# Wawung

A small co-op cooking game for 1 to 4 players, on one laptop or online. Start with a stall in Kuala Kangsar and cook your way through 20 cities and 200 levels.

Play: https://ashrafhamil.github.io/wawung/

On a laptop or PC, each player can use the keyboard, the mouse or a controller. On a phone, hold it sideways: joystick on the left, action button on the right. Change controls with the gear button.

## Play online

One player creates a room and shares the link or the 5-digit number. Up to 4 devices can join, phones and computers mixed. The game runs on the first player's device, and progress is saved there.

Devices connect directly through [PeerJS](https://github.com/peers/peerjs) (MIT, bundled in `src/lib`). If a network blocks that, moves and cook names go through a public MQTT relay (HiveMQ or Mosquitto), which is not private. Do not use a name you want to keep secret.

## Build

`node src/build.js` joins the files in `src/` into `index.html`. There is nothing to install.

## Voices

The Malay voice lines are synthetic. They were made with [Chatterbox Multilingual](https://github.com/resemble-ai/chatterbox) (MIT), using short reference clips from the Malay part of [FLEURS](https://huggingface.co/datasets/google/fleurs) by Google (CC BY 4.0). The clips were trimmed and filtered.

## Visit counts

The website counts visits with a self-hosted [Umami](https://umami.is), which uses no cookies. Room numbers and cook names are not sent to it. The offline file `wawung.html` counts nothing.
