# Blackmagic Audio Monitor

Controls the Blackmagic Audio Monitor over the network.

## Setup

Enter the address of the Audio Monitor. Leave the port at 9996.

## Actions

- **Audio Input** and **Audio Meter Mode**
- **Speaker Volume** and **Headphone Volume** set the volume from 0 to 255.
- **Speaker Volume: Adjust** and **Headphone Volume: Adjust** turn the volume up or down in steps.
- **Mute** and **Solo**

## Feedbacks

Audio input, audio meter mode, mute, solo, and speaker or headphone volume at or above a level.

## Variables

| Variable                   | Value                      |
| -------------------------- | -------------------------- |
| `audio_input`              | Name of the audio input    |
| `audio_meter`              | Meter mode                 |
| `mute`                     | On or Off                  |
| `solo`                     | Off, Left or Right         |
| `monitor_speaker_volume`   | Speaker volume, 0 to 255   |
| `monitor_headphone_volume` | Headphone volume, 0 to 255 |
