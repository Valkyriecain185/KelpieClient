use std::cell::RefCell;
use std::rc::Rc;
use std::sync::Arc;
use std::sync::atomic::{AtomicU32, Ordering};
use std::sync::mpsc::{Receiver, SyncSender, sync_channel};

use bytes::Bytes;
use freya::animation::{AnimNum, Ease, Function, use_animation};
use freya::elements::image::{ImageHandle, SamplingMode, image};
use freya::prelude::*;
use skia_safe::{AlphaType, Codec, ColorType, Data, ImageInfo, codec};
use tokio::sync::oneshot;

use crate::AppAssets;
use crate::hooks::use_splash;
use crate::i18n::t;
use crate::motion::use_animations_enabled;
use crate::theme::text_size;

/// The intro video as an animated WebP, which Skia decodes without a video codec to ship
const ASSET: &str = "intro.webp";
const LENGTH_MS: u64 = 6000;
const FADE_MS: u64 = 460;
/// One thread alone barely keeps up with 60 frames a second at this size
const DECODERS: usize = 3;
/// A decoded frame is 8 MB, so each decoder only keeps a couple waiting for their turn
const FRAMES_AHEAD: usize = 2;

const VIDEO_WIDTH: f32 = 1920.;
const VIDEO_HEIGHT: f32 = 1080.;
/// The middle of the picture that holds the logo and name, which must never be cropped
const SAFE_WIDTH: f32 = 1620.;

/// The video's own background, shown until its first frame is decoded
const TOP: Color = Color::from_rgb(0x13, 0x8d, 0x99);
const BOTTOM: Color = Color::from_rgb(0x0b, 0x3c, 0x5c);

struct Frame {
    at_ms: f32,
    width: u32,
    height: u32,
    /// Empty when the moment had already passed, so it wasn't worth decoding
    pixels: Bytes,
}

/// Decodes every `DECODERS`th frame from `first` until the receiver goes away. The asset has no
/// partial frames, so any of them can be decoded alone or skipped.
fn decode(
    asset: &[u8],
    first: usize,
    now_ms: &AtomicU32,
    frames: &SyncSender<Frame>,
    mut ready: Option<oneshot::Sender<()>>,
) -> Result<(), String> {
    let mut codec =
        Codec::from_data(Data::new_copy(asset)).ok_or("the intro is not a readable image")?;
    let size = codec.dimensions();
    let info = ImageInfo::new(size, ColorType::RGBA8888, AlphaType::Premul, None);
    let row_bytes = info.min_row_bytes();
    let mut at_ms = 0.;

    for index in 0..codec.get_frame_count() {
        let shown_ms = codec
            .get_frame_info(index)
            .ok_or_else(|| format!("frame {index} has no header"))?
            .duration as f32;
        if index % DECODERS == first {
            let mut pixels = Vec::new();
            if at_ms + shown_ms >= now_ms.load(Ordering::Relaxed) as f32 {
                pixels = vec![0; info.compute_byte_size(row_bytes)];
                let options = codec::Options {
                    frame_index: index,
                    ..Default::default()
                };
                let result =
                    codec.get_pixels_with_options(&info, &mut pixels, row_bytes, Some(&options));
                if result != codec::Result::Success {
                    return Err(format!("frame {index}: {result:?}"));
                }
            }
            let frame = Frame {
                at_ms,
                width: size.width as u32,
                height: size.height as u32,
                pixels: pixels.into(),
            };
            if frames.send(frame).is_err() {
                return Ok(());
            }
            if let Some(ready) = ready.take() {
                let _ = ready.send(());
            }
        }
        at_ms += shown_ms;
    }
    Ok(())
}

/// Hands out the frame for a moment in the video, skipping any the window was too slow for
struct Player {
    decoders: Vec<Receiver<Frame>>,
    /// The decoder that has the next frame
    turn: usize,
    next: Option<Frame>,
    now_ms: Arc<AtomicU32>,
    shown: Option<ImageHandle>,
    /// Resolves with the first frame, or fails if there won't be one
    ready: Option<oneshot::Receiver<()>>,
}

impl Player {
    fn start() -> Self {
        let now_ms = Arc::new(AtomicU32::new(0));
        let (ready_tx, ready) = oneshot::channel();
        let mut ready_tx = Some(ready_tx);
        let decoders = (0..DECODERS)
            .map(|first| {
                let (tx, rx) = sync_channel(FRAMES_AHEAD);
                let now_ms = now_ms.clone();
                // Only the first decoder has the first frame
                let ready = ready_tx.take();
                std::thread::spawn(move || {
                    let result = AppAssets::get(ASSET)
                        .ok_or_else(|| "the intro is missing".to_string())
                        .and_then(|asset| decode(&asset.data, first, &now_ms, &tx, ready));
                    if let Err(err) = result {
                        tracing::warn!("could not play the intro: {err}");
                    }
                });
                rx
            })
            .collect();
        Self {
            decoders,
            turn: 0,
            next: None,
            now_ms,
            shown: None,
            ready: Some(ready),
        }
    }

    fn take_next(&mut self) -> Option<Frame> {
        if self.next.is_none() {
            self.next = self.decoders[self.turn].try_recv().ok();
            if self.next.is_some() {
                self.turn = (self.turn + 1) % DECODERS;
            }
        }
        self.next.take()
    }

    fn frame_at(&mut self, ms: f32) -> Option<ImageHandle> {
        self.now_ms.store(ms as u32, Ordering::Relaxed);
        let mut due = None;
        while let Some(frame) = self.take_next() {
            if frame.at_ms > ms {
                self.next = Some(frame);
                break;
            }
            if !frame.pixels.is_empty() {
                due = Some(frame);
            }
        }
        if let Some(frame) = due {
            self.shown =
                ImageHandle::from_rgba(frame.width, frame.height, frame.pixels, AlphaType::Premul);
        }
        self.shown.clone()
    }
}

/// Fills the window, but gives up the bleed at the sides before it would crop the name.
/// Returns the size of the picture and its left offset, it always sits on the bottom edge.
fn placement(window: Size2D) -> (Size2D, f32) {
    let cover = (window.width / VIDEO_WIDTH).max(window.height / VIDEO_HEIGHT);
    let scale = cover.min(window.width / SAFE_WIDTH);
    let size = Size2D::new(VIDEO_WIDTH * scale, VIDEO_HEIGHT * scale);
    (size, (window.width - size.width) / 2.)
}

/// The opening animation, played over everything while the launcher starts underneath
#[derive(PartialEq)]
pub struct Intro;

impl Component for Intro {
    fn render(&self) -> impl IntoElement {
        // Outlives `intro`, which drops as soon as the fade begins
        let mounted = use_state(|| *use_splash().intro.peek());
        if !*mounted.read() {
            return rect().into_element();
        }
        IntroPlayback { mounted }.into_element()
    }
}

#[derive(PartialEq)]
struct IntroPlayback {
    mounted: State<bool>,
}

impl Component for IntroPlayback {
    fn render(&self) -> impl IntoElement {
        let mut mounted = self.mounted;
        let mut playing = use_splash().intro;
        let player = use_hook(|| Rc::new(RefCell::new(Player::start())));

        let time = use_animation(|_| {
            AnimNum::new(0., LENGTH_MS as f32)
                .time(LENGTH_MS)
                .function(Function::Linear)
        });
        let fade = use_animation(|_| {
            AnimNum::new(1., 0.)
                .time(FADE_MS)
                .ease(Ease::Out)
                .function(Function::Cubic)
        });

        let mut end = move || {
            if !*playing.peek() {
                return;
            }
            playing.set(false);
            let mut fade = fade;
            fade.start();
        };

        // Decoding takes a moment to get going, which must not eat into the video
        use_hook(|| {
            let ready = player.borrow_mut().ready.take();
            let mut time = time;
            spawn(async move {
                let playable = match ready {
                    Some(ready) => ready.await.is_ok(),
                    None => false,
                };
                if playable {
                    time.start();
                } else {
                    end();
                }
            });
        });

        let opacity = fade.get().value().clamp(0., 1.);
        use_side_effect_with_deps(&(opacity <= 0.), move |&gone| {
            if gone {
                mounted.set(false);
            }
        });

        let ms = time.get().value();
        let animated = use_animations_enabled();
        let over = ms >= LENGTH_MS as f32 || !animated;
        use_side_effect_with_deps(&over, move |&over| {
            if over {
                end();
            }
        });

        let window = *Platform::get().current_window().root_size.read();
        let (size, left) = placement(window);
        let frame = player.borrow_mut().frame_at(ms);

        rect()
            // `fill` would be what the page leaves over, which is nothing
            .width(Size::window_percent(100.))
            .height(Size::window_percent(100.))
            .position(Position::new_global().top(0.).left(0.))
            .layer(Layer::Overlay)
            .overflow(Overflow::Clip)
            .background(TOP)
            .opacity(opacity)
            .window_drag()
            .on_press(move |_| end())
            .on_global_key_down(move |_| end())
            .child(
                rect()
                    .position(Position::new_absolute().bottom(0.).left(left))
                    .width(Size::px(size.width))
                    .height(Size::px(size.height))
                    .background(LinearGradient::new().stop((TOP, 0.)).stop((BOTTOM, 100.)))
                    .maybe_child(frame.map(|frame| {
                        image(frame)
                            .width(Size::fill())
                            .height(Size::fill())
                            // Mipmaps would be rebuilt for every single frame
                            .sampling_mode(SamplingMode::Bilinear)
                    })),
            )
            .child(
                rect()
                    .position(Position::new_absolute().bottom(20.).right(24.))
                    // Above the frames, which would otherwise paint over it
                    .layer(Layer::Relative(8))
                    .child(
                        label()
                            .text(t("oneclient.intro.skip"))
                            .font_size(text_size(13.))
                            .color(Color::WHITE.with_a(200)),
                    ),
            )
            .into_element()
    }
}

#[cfg(test)]
mod tests {
    use std::time::Duration;

    use freya_testing::TestingRunner;

    use super::*;
    use crate::hooks::SplashState;

    #[test]
    fn the_intro_plays_through_to_the_full_name() {
        let mut player = Player::start();
        let started = std::time::Instant::now();
        let (mut frames, mut last) = (0, None);
        // The clock stands still, so nothing counts as late
        while started.elapsed() < Duration::from_secs(30) {
            match player.take_next() {
                Some(frame) => {
                    frames += 1;
                    last = Some(frame);
                }
                None if frames > 0 && last.as_ref().is_some_and(|f| f.at_ms > 5950.) => break,
                None => std::thread::sleep(Duration::from_millis(1)),
            }
        }
        println!("{frames} frames in {:?}", started.elapsed());

        let last = last.unwrap();
        assert!((355..=360).contains(&frames), "{frames}");
        // The K of the name
        let pixel = (540 * last.width as usize + 590) * 4;
        assert!(last.pixels[pixel..pixel + 3].iter().all(|&c| c > 240));
    }

    #[test]
    fn frames_that_are_already_late_are_skipped() {
        let mut player = Player::start();
        player.now_ms.store(5900, Ordering::Relaxed);
        let started = std::time::Instant::now();
        while player.frame_at(5900.).is_none() {
            assert!(started.elapsed() < Duration::from_secs(5));
            std::thread::sleep(Duration::from_millis(1));
        }
    }

    /// The colour in the top left corner, where only the intro is teal
    fn corner(test: &mut TestingRunner) -> [u8; 3] {
        let png = ::image::load_from_memory(&test.render()).unwrap().to_rgb8();
        png.get_pixel(3, 3).0
    }

    #[test]
    fn it_covers_the_window_then_leaves() {
        fn app() -> impl IntoElement {
            crate::hooks::use_provide_station(crate::state::AppState::default);
            rect()
                .expanded()
                .background(Color::BLACK)
                .child(rect().expanded())
                .child(Intro)
        }

        let (mut test, playing) = TestingRunner::new(
            app,
            (600., 400.).into(),
            |runner| {
                runner.provide_root_context(|| SplashState {
                    active: State::create(false),
                    home_ready: State::create(false),
                    intro: State::create(true),
                })
            },
            1.,
        );
        test.sync_and_update();
        std::thread::sleep(Duration::from_millis(500));
        test.poll(Duration::from_millis(16), Duration::from_millis(500));
        let [r, g, b] = corner(&mut test);
        assert!(r < 60 && g > 100 && b > 100, "{r} {g} {b}");
        assert!(*playing.intro.peek());

        let started = std::time::Instant::now();
        while *playing.intro.peek() {
            assert!(started.elapsed() < Duration::from_secs(20), "never ended");
            test.poll(Duration::from_millis(16), Duration::from_millis(100));
        }
        test.poll(
            Duration::from_millis(16),
            Duration::from_millis(2 * FADE_MS),
        );
        assert_eq!(corner(&mut test), [0, 0, 0]);
    }

    #[test]
    fn the_name_is_never_cropped() {
        for (width, height) in [(1200., 800.), (800., 600.), (1920., 1080.), (3440., 1440.)] {
            let (size, left) = placement(Size2D::new(width, height));
            let scale = size.width / VIDEO_WIDTH;
            assert!(left + 180. * scale >= 0., "{width}x{height}");
            assert!(left + 1740. * scale <= width, "{width}x{height}");
            assert!(size.width + 0.5 >= width);
        }
    }
}
