#!/usr/bin/env python3
"""Split a video into a numbered WebP frame sequence for the cinematic hero.

The hero (cine-hero.js) scrubs these frames on a <canvas> instead of seeking a
<video>, which keeps scroll playback smooth and lets frames preload gradually.

Usage:
    python3 tools/extract_frames.py path/to/video.mp4 --out frames
    python3 tools/extract_frames.py video.mp4 --out frames --fps 12 --quality 45 --width 852

Requires ffmpeg and ffprobe on PATH. Writes f0001.webp ... fNNNN.webp plus
manifest.json (frame count, fps, duration) that you can copy into the
data-* attributes of the hero in index.html.
"""
from __future__ import annotations

import argparse
import json
import logging
import shutil
import subprocess
import sys
from dataclasses import dataclass
from pathlib import Path

LOGGER = logging.getLogger("extract_frames")

DEFAULT_FPS = 12
DEFAULT_WIDTH = 852
DEFAULT_QUALITY = 45
WEBP_COMPRESSION_LEVEL = 6
FRAME_NAME_PATTERN = "f%04d.webp"
FRAME_GLOB = "f*.webp"
MANIFEST_NAME = "manifest.json"
LAST_FRAME_SEEK_SECONDS = "-0.05"
MIN_QUALITY = 0
MAX_QUALITY = 100


@dataclass(frozen=True)
class ExtractionSettings:
    """Everything the extraction needs, validated once at the edge."""

    video: Path
    out_dir: Path
    fps: int
    width: int
    quality: int


def run_command(command: list[str]) -> str:
    """Runs a command and returns stdout; raises RuntimeError with stderr on failure."""
    try:
        result = subprocess.run(command, capture_output=True, text=True, check=True)
    except FileNotFoundError as error:
        raise RuntimeError(f"'{command[0]}' was not found on PATH. Install ffmpeg first.") from error
    except subprocess.CalledProcessError as error:
        raise RuntimeError(f"{command[0]} failed: {error.stderr.strip()}") from error
    return result.stdout


def probe_duration_seconds(video: Path) -> float:
    """Returns the video duration in seconds using ffprobe."""
    output = run_command([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=nw=1:nk=1", str(video),
    ])
    return float(output.strip())


def scale_filter(settings: ExtractionSettings) -> str:
    """Builds the ffmpeg filter that resamples to the target fps and width."""
    return f"fps={settings.fps},scale={settings.width}:-2:flags=lanczos"


def webp_encoder_args(quality: int) -> list[str]:
    """Returns the shared libwebp encoder arguments."""
    return [
        "-c:v", "libwebp", "-quality", str(quality),
        "-compression_level", str(WEBP_COMPRESSION_LEVEL), "-preset", "photo",
    ]


def clear_previous_frames(out_dir: Path) -> None:
    """Removes frames from an earlier run so stale files never mix into the sequence."""
    for stale_frame in out_dir.glob(FRAME_GLOB):
        stale_frame.unlink()


def extract_sequence(settings: ExtractionSettings) -> int:
    """Writes the frame sequence and returns the number of frames produced."""
    settings.out_dir.mkdir(parents=True, exist_ok=True)
    clear_previous_frames(settings.out_dir)
    run_command([
        "ffmpeg", "-v", "error", "-y", "-i", str(settings.video),
        "-vf", scale_filter(settings), *webp_encoder_args(settings.quality),
        str(settings.out_dir / FRAME_NAME_PATTERN),
    ])
    return len(list(settings.out_dir.glob(FRAME_GLOB)))


def replace_last_frame_with_true_end(settings: ExtractionSettings, frame_count: int) -> None:
    """Swaps the last sampled frame for the real final frame of the video.

    fps resampling stops up to one frame short of the end, and the final frame
    is the resting composition the page settles on, so it must be exact.
    """
    last_frame_path = settings.out_dir / (FRAME_NAME_PATTERN % frame_count)
    run_command([
        "ffmpeg", "-v", "error", "-y", "-sseof", LAST_FRAME_SEEK_SECONDS,
        "-i", str(settings.video), "-update", "1", "-frames:v", "1",
        "-vf", f"scale={settings.width}:-2:flags=lanczos",
        *webp_encoder_args(settings.quality), str(last_frame_path),
    ])


def write_manifest(settings: ExtractionSettings, frame_count: int, duration: float) -> Path:
    """Writes manifest.json and returns its path."""
    manifest = {
        "frameCount": frame_count,
        "fps": settings.fps,
        "durationSeconds": round(duration, 3),
        "width": settings.width,
        "quality": settings.quality,
    }
    manifest_path = settings.out_dir / MANIFEST_NAME
    manifest_path.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    return manifest_path


def parse_settings(argv: list[str]) -> ExtractionSettings:
    """Parses and validates command-line arguments."""
    parser = argparse.ArgumentParser(description="Split a video into WebP frames for the hero.")
    parser.add_argument("video", type=Path, help="Source video file (mp4, mov, webm)")
    parser.add_argument("--out", type=Path, default=Path("frames"), help="Output folder")
    parser.add_argument("--fps", type=int, default=DEFAULT_FPS, help="Frames per second to keep")
    parser.add_argument("--width", type=int, default=DEFAULT_WIDTH, help="Output width in pixels")
    parser.add_argument("--quality", type=int, default=DEFAULT_QUALITY, help="WebP quality 0-100")
    args = parser.parse_args(argv)

    if not args.video.is_file():
        parser.error(f"video not found: {args.video}")
    if args.fps < 1 or args.width < 16:
        parser.error("--fps must be >= 1 and --width must be >= 16")
    if not MIN_QUALITY <= args.quality <= MAX_QUALITY:
        parser.error(f"--quality must be between {MIN_QUALITY} and {MAX_QUALITY}")
    return ExtractionSettings(args.video, args.out, args.fps, args.width, args.quality)


def main(argv: list[str] | None = None) -> int:
    """Entry point. Returns a process exit code."""
    logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
    settings = parse_settings(sys.argv[1:] if argv is None else argv)
    try:
        duration = probe_duration_seconds(settings.video)
        frame_count = extract_sequence(settings)
        if frame_count == 0:
            raise RuntimeError("ffmpeg produced no frames; check the input file.")
        replace_last_frame_with_true_end(settings, frame_count)
        manifest_path = write_manifest(settings, frame_count, duration)
    except (RuntimeError, ValueError, OSError) as error:
        LOGGER.error("%s", error)
        return 1

    total_kb = sum(frame.stat().st_size for frame in settings.out_dir.glob(FRAME_GLOB)) // 1024
    LOGGER.info("%d frames, %d KB total, %.2fs of video -> %s", frame_count, total_kb, duration, manifest_path)
    return 0


if __name__ == "__main__":
    sys.exit(main())
