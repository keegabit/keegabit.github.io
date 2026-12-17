export type ProjectImage = {
  src: string
  alt: string
  full?: string
}

type Section = {
  id: string
  title: string
  text: string
  code?: string
  image?: ProjectImage
}

export const categories = ['All', 'Games', 'Audio', 'Tools', 'Decompilation'] as const
export type Category = (typeof categories)[number]

export type Project = {
  slug: string
  title: string
  category: Exclude<Category, 'All'>
  label: string
  summary: string
  intro: string
  images: ProjectImage[]
  video?: string
  link?: { label: string; href: string }
  sections: Section[]
}

function still(name: string, alt: string): ProjectImage {
  const path = '/projects/space-colony/' + name
  return { src: path + '.webp', full: path + '-5k.webp', alt }
}

function shot(name: string, alt: string): ProjectImage {
  return { src: '/projects/' + name + '.webp', alt }
}

function cartridge(name: string, alt: string): ProjectImage {
  return { src: '/projects/hollowbrook/' + name + '.png', alt }
}

export function steamUrl(placement: 'homepage' | 'project' | 'gallery') {
  const query = new URLSearchParams({
    utm_source: 'keegabit.dev',
    utm_medium: 'referral',
    utm_campaign: 'ping_pan',
    utm_content: placement,
  })
  return 'https://store.steampowered.com/app/3973980/Ping_Pan/?' + query
}

export const spaceColony: Project = {
  slug: 'space-colony',
  title: 'Space Colony',
  category: 'Games',
  label: 'Colony sim',
  summary: 'Build a home on another planet.',
  intro: 'From orbit, it’s a power grid and a bunch of rooms. Zoom in and there’s a woman playing piano a few feet from somebody’s bed.',
  video: '/projects/space-colony/space-colony.mp4',
  images: [
    still('pad', 'A shuttle lifts off above the landing pad at night.'),
    still('dusk', 'The lights come on across the colony at dusk.'),
    still('arrival', 'A shuttle comes in over the desert.'),
    still('crew', 'Three crew members cross the yard in their spacesuits.'),
    still('ice', 'An overhead view of construction on the ice.'),
    still('music', 'A colonist plays the piano in the sleeping quarters.'),
    still('storm', 'A dust storm rolls in over the rocks.'),
    still('lava', 'The base sits between two rivers of lava.'),
    still('moon', 'A ringed planet hangs above the lunar surface.'),
  ],
  sections: [
    {
      id: 'two-scales',
      title: 'Down at eye level',
      text: 'I wanted to be able to lay out a whole base, then get down on the ground and walk around the place I’d just built. The solar panels you put down from above are the same ones you can see through the windows.',
    },
    {
      id: 'crew',
      title: 'The night shift',
      text: 'My favorite detail in the video is about 48 seconds in. Take a look at what’s on the monitor next to the power readout.',
    },
  ],
}

export const pingPan: Project = {
  slug: 'ping-pan',
  title: 'Ping Pan',
  category: 'Games',
  label: 'Physics puzzle · Windows',
  summary: 'Get a ping pong ball into a cup. Somehow.',
  intro: 'You get a ball, a cup, and a few frying pans. Put a pan where you think the ball will land, hit launch, and find out how far off you were.',
  images: [
    shot('ping-pan/portals', 'Two launchers, a trail of pans and a pair of portals in the attic.'),
    shot('ping-pan/backyard', 'A path of pans winds across the backyard to the slide.'),
    shot('ping-pan/kitchen', 'The kitchen course seen from above.'),
    shot('ping-pan/hallway', 'A tight shot past the stairs and down the hallway.'),
    shot('ping-pan/living-room', 'A launcher on the coffee table, with a red cup across the living room.'),
    shot('ping-pan/toys', 'A toy rocket stands in the way of the cup.'),
    shot('ping-pan/house', 'The blue house from the street.'),
    shot('ping-pan/bedroom', 'A launcher, a frying pan and a red cup on the sunlit bedroom floor.'),
    shot('ping-pan/attic', 'Cardboard boxes and a portal on the attic course.'),
  ],
  sections: [
    {
      id: 'what-it-is',
      title: 'That almost went in',
      text: 'The best misses are the ones that clip the rim. You can see exactly what to change. Then you turn a pan a couple of degrees and the ball goes sailing over the furniture.',
    },
    {
      id: 'how-it-was-made',
      title: 'Your solution counts',
      text: 'I made Ping Pan in Unreal Engine. There’s no prescribed route through a level. If you can make the shot with one bounce, great. If you can make it with twelve, I’d love to see the replay. There’s a level editor, too.',
    },
    {
      id: 'update',
      title: 'A whole house to play in',
      text: 'The screenshots here are from the update I’m working on. I’ve been building courses around a house, from the boxes in the attic to the slide in the backyard. The current release is on Steam.',
    },
  ],
}

export const moreProjects: Project[] = [
  {
    slug: 'model-cutter',
    title: 'Model Cutter',
    category: 'Games',
    label: 'Three.js · Chopabit',
    summary: 'Draw a line through a 3D model and watch the pieces fall.',
    intro: 'The fun part was getting a swipe on a flat screen to leave a real cut through a solid object.',
    images: [
      shot('model-cutter/cover', 'Model Cutter artwork with a glowing cut across a low-poly model.'),
      shot('model-cutter/level', 'The starting model before a cut.'),
      shot('model-cutter/slice', 'A slice through the first model on mobile.'),
    ],
    sections: [
      {
        id: 'cut',
        title: 'Where the finger goes',
        text: 'I project points along your swipe into the scene and check where the path enters and exits the mesh. A short swipe that stops inside the object leaves it intact. Go all the way through and the game splits it into pieces.',
      },
      {
        id: 'curves',
        title: 'Cutting corners',
        text: 'The game grew into Chopabit. I used Three.js and Manifold compiled to WebAssembly so a curved swipe can cut along several planes. You can even draw a loop to punch out the middle.',
      },
    ],
  },
  {
    slug: 'fallout-new-mutuals',
    title: 'Fallout: New Mutuals',
    category: 'Games',
    label: 'Fallout: New Vegas mod',
    summary: 'Meet Ramon, the tiny Securitron outside the Prospector Saloon.',
    intro: 'I put myself in Fallout: New Vegas. Then I gave the Courier a new companion named Ramon, a little Securitron with a gorilla on his screen.',
    images: [
      shot('fallout/goodsprings1', 'Keegan in conversation with the Courier.'),
      shot('fallout/goodsprings0', 'Outside the Prospector Saloon in Goodsprings.'),
      shot('fallout/ramon', 'The original gorilla portrait for Ramon’s screen.'),
    ],
    sections: [
      {
        id: 'ramon',
        title: 'A Taste of Freedom',
        text: 'Ramon can go wherever he wants in the Mojave, but he can’t feel the sun. His companion quest starts with a terminal entry about artificial people in the Commonwealth. What happens when you bring him the news?',
      },
      {
        id: 'banter',
        title: 'Two robots on the road',
        text: 'Ramon is 58% of the size of a regular Securitron. He has his own voice, a set of companion commands, and things to say to Kody if you get the two of them together.',
      },
    ],
  },
  {
    slug: 'hollowbrook',
    title: 'Hollowbrook',
    category: 'Games',
    label: 'ModRetro Chromatic',
    summary: 'A tiny farming RPG I made with Claude for the ModRetro Chromatic.',
    intro: 'You inherit the farm on the hill above Hollowbrook. There are weeds in the field and 28 days of spring to do something about it.',
    images: [
      cartridge('final_title', 'The Hollowbrook title screen at sunrise.'),
      cartridge('final_farm', 'The first morning on the farm.'),
      cartridge('35_harvest', 'Harvesting the first row of crops.'),
      cartridge('72_wren', 'Meeting Wren in the town square.'),
      cartridge('62_winter', 'Snow falling outside the farmhouse.'),
    ],
    sections: [
      {
        id: 'cartridge',
        title: '128 KB on a cartridge',
        text: 'I made Hollowbrook with Claude as a Game Boy Color game for the ModRetro Chromatic. The entire ROM fits in 128 KB, including the town, nine crops, four seasons, and the neighbors’ daily routines.',
      },
      {
        id: 'rain',
        title: 'Rain means a day off',
        text: 'Plants grow on the days they get water. When it rains you can leave the watering can at home and spend the day in town. Trouble is, a few of the people you might want to talk to stay home when it rains, too.',
      },
    ],
  },
  {
    slug: 'dum-daw',
    title: 'Siren',
    category: 'Audio',
    label: 'Web DAW',
    summary: 'A whole music studio in a browser tab.',
    intro: 'Pick a kick drum, draw in a bass line, then arrange and mix the whole track. I built a DAW that runs in a browser.',
    images: [{ src: '/dum-daw.png', alt: 'Siren’s channel rack, sequencer and playlist.' }],
    link: { label: 'Open Siren', href: 'https://dumbflstudio.com/' },
    sections: [
      {
        id: 'what-it-is',
        title: 'From a loop to a track',
        text: 'The channel rack is where I start a beat. Open a pattern in the piano roll to edit the notes, lay copies out in the playlist, then send each instrument to a mixer channel for effects, sends, and sidechaining.',
      },
      {
        id: 'why-it-exists',
        title: 'Why a browser?',
        text: 'I wanted to see how far I could get with the audio tools already on somebody’s computer. You can open the same link on a different machine and start making music without installing a host.',
      },
      {
        id: 'how-it-was-made',
        title: 'Two clocks',
        text: 'The interface only needs to draw a few dozen times a second. An audio buffer has a much tighter deadline. React handles the editors and hands changes to a scheduler, which looks half a second ahead.',
      },
      {
        id: 'audio-engine',
        title: 'The audio engine',
        text: 'Each instrument and effect runs in its own AudioWorklet. A note can land partway through a buffer, so the processor places it at the right sample offset. Work queues and buffers have fixed limits.',
        code: 'Playlist → scheduler → timed MIDI and automation\nInstruments → mixer inserts → sends → master → speakers',
      },
      {
        id: 'wasm-and-plugins',
        title: 'Sharing a synth between hosts',
        text: 'Webler uses the same C++ synth engine in its native plugin and its WebAssembly build. The browser host speaks WAM 2. Closing a plugin’s editor leaves its audio instance running, with all its settings intact.',
      },
      {
        id: 'mixer-and-scheduling',
        title: 'Moving a fader',
        text: 'Dragging a fader just updates a parameter. Rewiring a send rebuilds part of the mixer graph. Keeping those paths separate means I can ride a fader without interrupting the track.',
      },
      {
        id: 'scale-and-state',
        title: 'Long sessions',
        text: 'The piano roll and playlist use a canvas and only draw what’s in view. The scheduler indexes the arrangement so jumping to the end of a song doesn’t mean reading every event from the beginning.',
      },
      {
        id: 'what-is-next',
        title: 'What still gets tricky',
        text: 'A long enough stall can outrun the scheduler. I’m also working on offline rendering for projects with samples and hosted plugins. A native VST3 still needs a web build to run here.',
      },
    ],
  },
  {
    slug: 'silt',
    title: 'SILT',
    category: 'Games',
    label: 'PS2-style survival RPG',
    summary: 'The river’s rising. You have enough power for one set of pumps.',
    intro: 'You’re on shift at Flood Control Station 03. Lowbank needs drinking water. The crew needs to drain the station. Which pumps get the power?',
    images: ['forebay', 'estuary', 'lantern-hill', 'picturehouse'].map((name, i) =>
      shot('silt/' + name, ['Inside Flood Control Station 03.', 'The estuary from the dock.', 'The walk up Lantern Hill.', 'A screening at the Water Street picture house.'][i]),
    ),
    sections: [
      {
        id: 'lowbank',
        title: 'Across the river',
        text: 'I built this PS2-style RPG for the browser. You can catch the ferry and visit the people who depend on those pumps. You’ll know how your shift went when you try the taps in town.',
      },
      {
        id: 'darkroom',
        title: 'Down Rope Lane',
        text: 'There’s a darkroom with a set of flood negatives. Make a print, take it to the local picture house, and you can put on a screening for the people in the photographs.',
      },
    ],
  },
  {
    slug: 'vst-test-bench',
    title: 'VST Test Bench',
    category: 'Audio',
    label: 'Plugin development',
    summary: 'A keyboard and a place to try a synth while I’m building it.',
    intro: 'Sometimes I just want to change a filter, play a chord, and hear what broke.',
    images: [
      shot('audio/bench', 'The Siren wavetable instrument in my WAM 2 test bench.'),
      shot('audio/webler', 'Webler, a synth with a shared C++ audio engine.'),
    ],
    sections: [
      {
        id: 'bench',
        title: 'One instrument at a time',
        text: 'The bench hosts the web builds of my plugins in isolation. Start the audio and the row of keys from A to L becomes a piano. The black keys are on the row above.',
      },
      {
        id: 'webler',
        title: 'Webler',
        text: 'Webler is a polyphonic subtractive synth I built in C++. The same engine runs in a Windows VST3 and in a browser AudioWorklet. That gives me a small place to check presets and controls before I load the plugin in a full session.',
      },
    ],
  },
  {
    slug: 'herdy-gerdy',
    title: 'Herdy Gerdy',
    category: 'Decompilation',
    label: 'PlayStation 2',
    summary: 'Working backward from a PS2 game to readable source code.',
    intro: 'I’m working on decompiling Herdy Gerdy for the PlayStation 2, one function at a time.',
    images: [
      shot('herdy-gerdy/porch', 'Testing Gerdy’s facial expressions outside the hut.'),
      shot('herdy-gerdy/herd', 'A flock of Doops inside the pen on the forest path.'),
      shot('herdy-gerdy/gromp', 'Gerdy runs into a pink Gromp by the fence.'),
      shot('herdy-gerdy/hut', 'A trail of yellow bells leads up to the hut.'),
      shot('herdy-gerdy/honey', 'Gerdy at the mouth of a cave beside a pile of honeycombs.'),
      shot('herdy-gerdy/hud-map', 'The October code map, filtered to the functions that draw the HUD.'),
    ],
    sections: [
      {
        id: 'ps2',
        title: 'What counts as a match?',
        text: 'A decompiler gives me a first pass at what a function might have looked like. I can rewrite that in C++, compile it, then compare the instructions against the original. Even a small difference can point to a type I got wrong.',
      },
      {
        id: 'tools',
        title: 'The workbench',
        text: 'I set up a Linux environment with Ghidra and a processor module for the PS2’s Emotion Engine. Keeping the tools in a container lets me repeat the same comparisons as I go.',
      },
    ],
  },
  {
    slug: 'infamous',
    title: 'inFAMOUS',
    category: 'Decompilation',
    label: 'PlayStation 3',
    summary: 'Rebuilding the PS3 game and testing it in a browser.',
    intro: 'I’m working on reconstructing the original inFAMOUS. In the browser build I can switch to collision view and see exactly what Cole can run into.',
    images: [
      shot('infamous/prologue', 'Cole in the wreckage of Empire City during the prologue.'),
      shot('infamous/tracks', 'Running under the elevated tracks in the browser build.'),
      shot('infamous/collision', 'Collision view. The blue capsule stands in for Cole.'),
      shot('infamous/street', 'Testing daylight and shadows on the street beside the park.'),
      shot('infamous/bolt', 'Cole firing an electric bolt down the street.'),
      shot('infamous/sparks', 'A trail of sparks against the evening sky.'),
      shot('infamous/energy', 'A close look at the electrical charge meter on the Hero path.'),
      shot('infamous/comparisons', 'Side-by-side checks of lighting, textures, shadows and the HUD.'),
      shot('infamous/ghidra', 'A frame from my video showing how instructions map to Ghidra’s decompiler output.'),
    ],
    sections: [
      {
        id: 'ps3',
        title: 'Starting small',
        text: 'My first target was a single function that behaves the same way on the PS3, a desktop, and in a browser. The PS3 stores bytes in a different order than a typical PC. Even loading a number from memory needs some care.',
      },
      {
        id: 'tools',
        title: 'Checking the details',
        text: 'A street can look right until you start moving. Take the shop windows. The posters sit on the glass, but the room behind them needs to shift as you walk past. I keep before and after shots so I can check details like that side by side.',
      },
    ],
  },
  {
    slug: 'still-here',
    title: 'Still Here',
    category: 'Games',
    label: 'PS2-style apartment sim',
    summary: 'An apartment full of things you can pick up. Including the cat.',
    intro: 'I built a little apartment and kept finding new things to simulate. Even the cat’s food bowl knows how hot it is.',
    images: [
      shot('still-here/apartment', 'At the desk in Apartment 04.'),
      shot('still-here/floorplan', 'The whole apartment viewed from above.'),
    ],
    sections: [
      {
        id: 'apartment',
        title: 'Apartment 04',
        text: 'It’s a PS2-inspired game with a cast of neighbors and a cat called Miso. Objects keep track of their temperature, moisture, and damage. You can fold a piece of cloth or try fitting it in a drawer.',
      },
      {
        id: 'lighting',
        title: 'Keeping the lights on',
        text: 'Underneath the apartment is a Three.js renderer I built with WebGPU and a WebGL 2 fallback. It updates reflections a little at a time so the whole room doesn’t have to be rendered again on every frame.',
      },
    ],
  },
  {
    slug: 'tape-machine',
    title: 'Tape Machine',
    category: 'Audio',
    label: 'VST3 · Windows',
    summary: 'Tape saturation, a little pitch wobble, and as much hiss as you like.',
    intro: 'I wanted one knob for a little tape warmth and a few more for when I want to ruin a perfectly good recording.',
    images: [{ src: '/tape-machine-vst.png', alt: 'The reels, meters and controls in Tape Machine.' }],
    sections: [
      {
        id: 'what-it-is',
        title: 'The tape deck',
        text: 'Tape Machine is a Windows VST3 and standalone effect built with JUCE and C++20. The reels follow the host transport. Stop the song and the tape stops too.',
      },
      {
        id: 'signal-path',
        title: 'Signal path',
        text: 'The transport adds 6 ms of delay. I report it to the host and line up the dry signal, so turning the mix knob doesn’t shift the timing.',
        code: 'Drive → saturation → head bump → tone → hiss\nWow / flutter → DC filter → dry / wet mix → Degrade → output',
      },
      {
        id: 'tape-processing',
        title: 'A little pitch drift',
        text: 'Drive adds up to 24 dB before saturation. Bias changes the symmetry of the curve. The head bump sits around 92 Hz. Wow introduces a slow pitch change around 0.38 Hz, while flutter moves much faster at about 6.15 Hz.',
      },
      {
        id: 'degrade-processing',
        title: 'Degrade',
        text: 'This section gets its own bypass. You can clip the signal, take the resolution down to four bits, drop the sample rate as low as 1 kHz, and filter the result.',
      },
      {
        id: 'plugin-integration',
        title: 'Inside FL Studio',
        text: 'Right-click a knob to link it to a controller or create an automation clip. JUCE handles parameter state and preset recall. The processor smooths the changes and avoids allocating memory on the audio thread.',
      },
      {
        id: 'web-version',
        title: 'On the web',
        text: 'I’m using Emscripten to compile the same DSP core to WebAssembly. A WAM 2 adapter connects the interface to an AudioWorklet.',
        image: { src: '/tape-machine-web-architecture.png', alt: 'How the C++ engine connects to the desktop and browser plugins.' },
      },
      {
        id: 'validation',
        title: 'Checking the output',
        text: 'My tests cover saturation symmetry, low-level gain, fixed delay, and whether the plugin’s reported latency matches the sound that actually comes out.',
      },
    ],
  },
  {
    slug: 'tp-games',
    title: 'tp.games',
    category: 'Games',
    label: 'Multiplayer · Web',
    summary: 'Party games where everyone already has a controller.',
    intro: 'Put the game on the biggest screen in the room. Everyone else can join from their phone.',
    images: [shot('tp-games', 'tp.games logo')],
    link: { label: 'Play tp.games', href: 'https://play.tp.games/' },
    sections: [
      {
        id: 'what-it-is',
        title: 'Pass the room code',
        text: 'One person opens a room and shares the code. Friends join in a browser, so nobody needs to install an app before the first round.',
      },
      {
        id: 'how-it-was-made',
        title: 'Two views of the same game',
        text: 'The host shows the action everyone can see. The phones have a separate view for controls and anything you want to keep secret from the person sitting next to you.',
      },
    ],
  },
  {
    slug: 'handwritten-outreach',
    title: 'Handwriting Robot',
    category: 'Tools',
    label: 'Robotics',
    summary: 'A pen plotter that writes real letters in ink.',
    intro: 'I hooked a handwriting model up to a robot that holds a pen. Now it can write someone a letter, right down to the little variations between two lowercase e’s.',
    images: [
      shot('robot', 'The plotter moving a pen across the page.'),
      { src: '/handwritten-outreach.jpg', alt: 'A finished letter written by the plotter.' },
    ],
    sections: [
      {
        id: 'what-it-is',
        title: 'An anniversary in the calendar',
        text: 'Say it’s been a year since a client bought a house. The system finds that date in the CRM, drafts a note about the occasion, and turns the words into strokes the pen can follow.',
      },
      {
        id: 'automation-architecture',
        title: 'One pen at a time',
        text: 'The computer can prepare a stack of letters in the time it takes the robot to write one. A queue keeps the two jobs separate. The worker waits until the machine is free, writes the next letter, then marks it complete.',
        code: 'Calendar check → draft → handwriting model → queue\nRobot ready? → write in ink → update the CRM',
      },
    ],
  },
]

export const featuredProjects = [pingPan, spaceColony]
export const projects = [...featuredProjects, ...moreProjects]

export function projectUrl(project: Project) {
  return project === pingPan ? '/ping-pan/' : '#/projects/' + project.slug
}
