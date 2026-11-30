import os
import math
import wave
import struct
import random

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_DIR = os.path.join(BASE_DIR, "assets", "audio")
os.makedirs(AUDIO_DIR, exist_ok=True)

SR = 22050
BPM = 128
BEAT = 60.0 / BPM          # ~0.46875s
STEP = BEAT / 4.0          # 16th note (~0.1171875s)
BAR_STEPS = 16
NUM_BARS = 32              # 32 bars = ~60 seconds (4 distinct 8-bar sections)
TOTAL_STEPS = BAR_STEPS * NUM_BARS
DURATION = TOTAL_STEPS * STEP
NUM_SAMPLES = int(DURATION * SR)

random.seed(12345)


def midi_to_freq(m):
    return 440.0 * (2.0 ** ((m - 69) / 12.0))


def soft_clip(x, drive=1.5):
    return math.tanh(x * drive)


def add_note(buf, start_s, dur_s, freq, vol, kind="bass"):
    i0 = int(start_s * SR)
    n = int(dur_s * SR)
    if i0 >= len(buf) or n <= 0:
        return
    i1 = min(len(buf), i0 + n)
    lp = 0.0
    lp2 = 0.0
    for i in range(i0, i1):
        t = (i - i0) / SR
        u = (i - i0) / n

        # Envelope
        att = min(1.0, t / 0.012)
        rel = max(0.0, 1.0 - max(0.0, (u - 0.65) / 0.35))
        env = att * rel

        if kind == "bass":
            # Warm punchy rock bass (fundamental + 2nd harmonic)
            w = math.sin(2 * math.pi * freq * t) * 0.78 + math.sin(4 * math.pi * freq * t) * 0.22
            val = soft_clip(w, 1.4) * env * vol
        elif kind == "rhythm":
            # Palm-muted warm power-chord guitar (detuned saw-like + low-pass)
            p1 = (t * freq) % 1.0
            p2 = (t * freq * 1.004) % 1.0
            raw = ((2 * p1 - 1) + (2 * p2 - 1)) * 0.5
            lp += 0.18 * (raw - lp)
            decay = math.exp(-t * 6.5)
            val = soft_clip(lp, 1.8) * att * decay * vol
        elif kind == "lead":
            # Smooth melodic rock lead with gentle vibrato
            vib = math.sin(2 * math.pi * 5.2 * t) * (0.004 if t > 0.08 else 0.0)
            f = freq * (1.0 + vib)
            p1 = (t * f) % 1.0
            p2 = (t * f * 0.997) % 1.0
            raw = ((2 * p1 - 1) + (2 * p2 - 1)) * 0.5
            lp += 0.22 * (raw - lp)
            lp2 += 0.22 * (lp - lp2)
            val = soft_clip(lp2, 1.5) * env * vol
        else:  # pad / arp
            w = math.sin(2 * math.pi * freq * t) * 0.7 + math.sin(6 * math.pi * freq * t) * 0.15
            val = w * env * vol

        buf[i] += val


def add_drum(buf, start_s, kind):
    i0 = int(start_s * SR)
    if kind == "kick":
        n = int(0.18 * SR)
        for i in range(i0, min(len(buf), i0 + n)):
            t = (i - i0) / SR
            f = 135.0 * math.exp(-t * 28.0) + 46.0
            env = math.exp(-t * 16.0)
            buf[i] += soft_clip(math.sin(2 * math.pi * f * t), 1.6) * env * 0.42
    elif kind == "snare":
        n = int(0.16 * SR)
        lp = 0.0
        for i in range(i0, min(len(buf), i0 + n)):
            t = (i - i0) / SR
            tone = math.sin(2 * math.pi * 185.0 * t) * math.exp(-t * 24.0)
            noise = (random.random() * 2.0 - 1.0)
            lp += 0.35 * (noise - lp)
            env = math.exp(-t * 18.0)
            buf[i] += (tone * 0.32 + lp * 0.68) * env * 0.26
    elif kind == "hat":
        n = int(0.055 * SR)
        hp_prev = 0.0
        for i in range(i0, min(len(buf), i0 + n)):
            t = (i - i0) / SR
            noise = (random.random() * 2.0 - 1.0)
            hp = noise - hp_prev * 0.85
            hp_prev = noise
            env = math.exp(-t * 55.0)
            buf[i] += hp * env * 0.07


def generate_rock_track():
    buf = [0.0] * NUM_SAMPLES

    # Chord progressions per 8-bar section (in MIDI root notes, E minor rock)
    # E2=40, G2=43, A2=45, B2=47, C3=48, D3=50
    prog_A = [40, 40, 43, 45, 40, 40, 47, 45]  # Driving E-G-A / E-B-A
    prog_B = [48, 48, 50, 50, 40, 40, 43, 47]  # Uplifting C-D-Em-G-B
    prog_C = [45, 45, 48, 48, 43, 43, 47, 47]  # Atmospheric Am-C-G-B bridge
    prog_D = [40, 43, 45, 48, 50, 48, 47, 47]  # Climax turnaround

    lead_B = [
        (0, 64, 3), (3, 67, 3), (6, 69, 2), (8, 71, 4), (12, 69, 2), (14, 67, 2),
        (0, 64, 4), (4, 62, 4), (8, 64, 6),
        (0, 67, 3), (3, 71, 3), (6, 72, 2), (8, 74, 4), (12, 72, 2), (14, 71, 2),
        (0, 69, 4), (4, 67, 4), (8, 66, 6),
    ]

    lead_D = [
        (0, 76, 3), (3, 74, 3), (6, 72, 2), (8, 71, 4), (12, 69, 4),
        (0, 67, 3), (3, 69, 3), (6, 71, 2), (8, 74, 6),
    ]

    for bar in range(NUM_BARS):
        section = bar // 8  # 0=A, 1=B, 2=C, 3=D
        b_in_sec = bar % 8
        root = [prog_A, prog_B, prog_C, prog_D][section][b_in_sec]
        t_bar = bar * BAR_STEPS * STEP

        # Drums (varied per section so it breathes)
        for s_idx in range(BAR_STEPS):
            ts = t_bar + s_idx * STEP
            if section != 2:  # Full rock beat in A, B, D
                if s_idx in (0, 6, 8, 10):
                    add_drum(buf, ts, "kick")
                if s_idx in (4, 12):
                    add_drum(buf, ts, "snare")
                if s_idx % 2 == 0:
                    add_drum(buf, ts, "hat")
            else:  # Lighter breakdown beat in C
                if s_idx in (0, 8):
                    add_drum(buf, ts, "kick")
                if s_idx == 12:
                    add_drum(buf, ts, "snare")
                if s_idx % 4 == 2:
                    add_drum(buf, ts, "hat")

        # Bassline
        for s_idx in (0, 2, 4, 6, 8, 10, 12, 14):
            ts = t_bar + s_idx * STEP
            note = root + (12 if s_idx in (6, 14) and section != 2 else 0)
            add_note(buf, ts, STEP * 1.6, midi_to_freq(note), 0.28, "bass")

        # Rhythm power chords (root + fifth)
        if section != 2:
            for s_idx in (0, 3, 6, 8, 12):
                ts = t_bar + s_idx * STEP
                add_note(buf, ts, STEP * 2.2, midi_to_freq(root + 12), 0.14, "rhythm")
                add_note(buf, ts, STEP * 2.2, midi_to_freq(root + 19), 0.11, "rhythm")
        else:
            # Clean arpeggio in bridge C
            arp = [root + 12, root + 15, root + 19, root + 24]
            for s_idx in range(0, 16, 2):
                ts = t_bar + s_idx * STEP
                add_note(buf, ts, STEP * 1.9, midi_to_freq(arp[(s_idx // 2) % 4]), 0.12, "pad")

        # Lead melody in B and D
        if section == 1:
            phrase = lead_B[(b_in_sec % 4) * 4 : (b_in_sec % 4) * 4 + 4] if (b_in_sec % 4) < 2 else []
            # Play curated 2-bar phrases on bars 0-1, 4-5
            if b_in_sec in (0, 4):
                for s_off, m_note, dur_st in lead_B[:6]:
                    add_note(buf, t_bar + s_off * STEP, dur_st * STEP, midi_to_freq(m_note), 0.16, "lead")
            elif b_in_sec in (1, 5):
                for s_off, m_note, dur_st in lead_B[6:9]:
                    add_note(buf, t_bar + s_off * STEP, dur_st * STEP, midi_to_freq(m_note), 0.16, "lead")
            elif b_in_sec in (2, 6):
                for s_off, m_note, dur_st in lead_B[9:15]:
                    add_note(buf, t_bar + s_off * STEP, dur_st * STEP, midi_to_freq(m_note), 0.16, "lead")
            else:
                for s_off, m_note, dur_st in lead_B[15:]:
                    add_note(buf, t_bar + s_off * STEP, dur_st * STEP, midi_to_freq(m_note), 0.16, "lead")
        elif section == 3 and b_in_sec % 2 == 0:
            for s_off, m_note, dur_st in lead_D[:5]:
                add_note(buf, t_bar + s_off * STEP, dur_st * STEP, midi_to_freq(m_note), 0.17, "lead")
        elif section == 3 and b_in_sec % 2 == 1:
            for s_off, m_note, dur_st in lead_D[5:]:
                add_note(buf, t_bar + s_off * STEP, dur_st * STEP, midi_to_freq(m_note), 0.17, "lead")

    # Normalize & smooth loop fade (15ms at start & end)
    peak = max(1e-6, max(abs(x) for x in buf))
    gain = 0.78 / peak
    fade_n = int(0.015 * SR)

    out_path = os.path.join(AUDIO_DIR, "rock_theme.wav")
    with wave.open(out_path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        frames = bytearray()
        for i, x in enumerate(buf):
            f_mul = 1.0
            if i < fade_n:
                f_mul = i / fade_n
            elif i > NUM_SAMPLES - fade_n:
                f_mul = (NUM_SAMPLES - i) / fade_n
            sample = max(-32767, min(32767, int(x * gain * f_mul * 32767)))
            frames.extend(struct.pack("<h", sample))
        wf.writeframes(frames)

    print(f"Generated {out_path} ({DURATION:.1f}s, {os.path.getsize(out_path) // 1024} KB)")


if __name__ == "__main__":
    generate_rock_track()
