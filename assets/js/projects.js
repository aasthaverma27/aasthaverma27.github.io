// Every project on the site lives here. To add one, copy a block and edit it,
// then run `npm run pages` to (re)generate its page under projects/<id>/.
//
//   id           short unique slug (also the page URL: /projects/<id>/)
//   title        project name
//   area         one of the AREAS keys below (filter chips)
//   tags         extra AREAS keys this project should also show up under
//   org, when    where and when (when is optional)
//   team         true if it was a team project
//   result       the one-line headline outcome
//   description  the paragraph shown on the project card
//   overview     paragraphs for the project page
//   points       "What I did" bullets on the project page
//   stack        tools, separated by " · " (shown as tags)
//   media        { video, poster, badge } or { image, badge } (files in assets/media/)
//   youtube      optional YouTube video id, embedded at the top of the project page
//   figure       optional { image, caption } shown under the top media on the project page
//   gallery      optional list of { image | video, poster, caption } shown as a grid on the project page
//   page         set only for hand-written pages (otherwise one is generated)
//   links        [label, url] pairs
//   featured     true to show it in the big cards at the top
//   hideOnHome   true to leave it off the home page list (it stays on the Projects page)

export const AREAS = {
  learning: 'Robot learning',
  sim2real: 'Sim-to-real',
  humanoid: 'Humanoid control',
  ros: 'ROS 2 & navigation',
  hardware: 'Hardware',
  software: 'Software & ML',
};

const GH = 'https://github.com/aasthaverma27';

export const PROJECTS = [
  {
    id: 'dexterous-rl', hideOnHome: true,
    title: 'Dexterous cube pick-and-place with GPU-parallel RL',
    area: 'learning', tags: ['humanoid'], org: 'Research project',
    result: '0 → 96% lift rate',
    description: 'Dexterous pick-and-place with a Unitree G1 arm and a BrainCo Revo2 multi-fingered hand, trained with SAPG reinforcement learning in GPU-parallel MuJoCo-Warp. The policy started at a 0% lift rate; redesigning the reward and the training curriculum took it to 96%.',
    overview: [
      'Learning to grasp and lift with a multi-fingered hand is a hard exploration problem: early on, the policy never lifted the cube at all.',
      'I trained SAPG (Split and Aggregate Policy Gradients) policies in GPU-parallel simulation with MuJoCo-Warp, on a model of the G1 arm with a BrainCo Revo2 hand. Redesigning the reward shaping and the curriculum is what moved the lift rate from zero to 96%.',
    ],
    points: ['Set up GPU-parallel training in MuJoCo-Warp for the G1 arm and BrainCo Revo2 hand', 'Redesigned the reward and the curriculum for SAPG policies', 'Took the lift rate from 0% to 96%'],
    stack: 'SAPG · Reinforcement learning · MuJoCo-Warp · Unitree G1 · BrainCo Revo2',
    media: { video: 'dex-rollout.mp4', poster: 'dex-rollout.jpg', badge: 'sim' },
    figure: { image: 'dex-strip.jpg', caption: 'Deterministic rollout of the final policy, rendered in MuJoCo (t = 0 to 3 s): the hand descends onto the 6 cm cube, closes its coupled fingers around it, lifts it, then rotates the wrist so the cube rests on the palm near the goal.' },
    links: [],
  },



  {
    id: 'warehouse-drone',
    title: 'Warehouse drone (e-Yantra semi-finalist, IIT Bombay)',
    area: 'ros', org: 'e-Yantra Robotics Competition, IIT Bombay',
    result: 'Semi-finalist',
    description: 'An autonomous indoor drone for the e-Yantra Robotics Competition run by IIT Bombay, which reached the semi-finals. It uses WhyCon markers for precise indoor localization, ROS 2 actions and services for modular motion planning, and classically designed and tuned PID control with signal filtering for stable flight.',
    overview: [
      'The Warehouse Drone theme asks for a drone that flies autonomously and precisely indoors. The project reached the semi-finals of the e-Yantra Robotics Competition (IIT Bombay).',
      'Position comes from WhyCon marker tracking, which keeps flight stable indoors. Motion planning is built on ROS 2 actions and services so navigation stays modular, and the controllers are PID loops designed and tuned with classical control methods, with signal filtering to reduce sensor noise.',
    ],
    points: ['WhyCon indoor position estimation', 'Motion planning with ROS 2 actions and services', 'PID design and tuning with classical control methods', 'Signal filtering to reduce sensor noise'],
    stack: 'ROS 2 · Python · WhyCon · PID control',
    media: { image: 'wd-arena.jpg', badge: 'real' },
    youtube: '0eraNsVve2w',
    links: [['Watch the video', 'https://youtu.be/0eraNsVve2w'], ['Code', `${GH}/Warehouse_Drone`]],
  },
  {
    id: 'krishi-cobot',
    title: 'Krishi Cobot (e-Yantra)',
    area: 'ros', org: 'e-Yantra Robotics Competition, IIT Bombay',
    result: 'From-scratch navigation and LiDAR perception',
    description: 'An agricultural cobot for the e-Yantra Robotics Competition. I wrote a from-scratch navigation pipeline with obstacle avoidance, following waypoints from Euclidean distance and heading error, and used RANSAC on raw LiDAR scans to detect geometric features despite noise and partial views.',
    overview: [
      'Krishi Cobot is e-Yantra’s agricultural robotics theme. Instead of relying on an off-the-shelf navigation stack, I wrote the mobile robot’s navigation from scratch, with obstacle avoidance.',
      'Waypoints are followed in sequence by computing the Euclidean distance and heading error to each target pose. For perception, raw LiDAR scans are processed with RANSAC to detect geometric features and shapes, which keeps detection robust to noise and partial observations.',
    ],
    points: ['From-scratch navigation pipeline with obstacle avoidance', 'Sequential waypoint navigation from distance and heading error', 'RANSAC feature and shape detection on raw LiDAR scans'],
    stack: 'ROS 2 · Python · LiDAR · RANSAC · Control systems',
    media: { image: 'krishi.jpg', badge: 'sim' },
    youtube: 'ISZcFXKzODM',
    links: [['Watch the video', 'https://www.youtube.com/watch?v=ISZcFXKzODM']],
  },

  {
    id: 'gps-nav2',
    title: 'GPS navigation with Nav2',
    area: 'ros', org: 'A.T.O.M Robotics Lab', when: '2025',
    result: 'Live GPS navigation on a robot',
    description: 'Real-time GPS-based navigation on the ROS 2 Nav2 stack. GPS is integrated with robot localization and live path planning, visualized in Mapviz, and fused with IMU data for accurate state estimation and goal execution on a live robot.',
    overview: [
      'Outdoor robots can’t rely on indoor maps. This project brings GPS into the ROS 2 Nav2 stack for real-time navigation.',
      'GPS data is integrated with robot localization and live path planning, with Mapviz for visualization. IMU and GPS are fused for accurate state estimation, and the system was run on a live robot.',
    ],
    points: ['GPS integration with robot localization and Nav2 path planning', 'Mapviz visualization', 'IMU + GPS fusion for state estimation on a live robot'],
    stack: 'ROS 2 · Nav2 · Mapviz · Sensor fusion · Python',
    media: { image: 'gps-nav2.jpg', badge: 'sim' },
    links: [['Code', `${GH}/gps_nav2`]],
  },
  {
    id: 'mr-robot-gui',
    title: 'MR-ROBOT web control UI', team: true,
    area: 'ros', tags: ['software'], org: 'A.T.O.M Robotics Lab', when: '2024',
    result: 'Drive, monitor and send goals to a ROS robot from any browser',
    description: 'A browser-based control and monitoring interface for A.T.O.M’s MR-ROBOT. It connects a ROS Noetic robot to a web page over WebSocket through the rosbridge suite, so from any browser you can stream the robot’s camera, follow it on a live minimap, double-click the map to send navigation goals, and drive it with WASD keys or an on-screen joystick. Built as a team project at the A.T.O.M Robotics Lab.',
    overview: [
      'MR-ROBOT is the A.T.O.M Robotics Lab’s autonomous mobile robot. This interface lets anyone control and monitor it from a web browser instead of a terminal: you enter the ROS server port, the local IPv4 address and the video server port, press the power button, and the page connects to the robot over WebSocket through the rosbridge suite.',
      'Once connected, the page streams the robot’s camera through web_video_server and shows its position on a minimap using robot_pose_publisher. Double-clicking the minimap opens a full-screen map, where a double-click sets a navigation goal for the robot. For manual driving there are keyboard controls (W, A, S, D, with Shift to speed up) and an on-screen joystick, and the interface shows the robot’s animated “emotions”.',
      'The UI was developed against the MR-ROBOT Gazebo simulation, a house world with camera, LiDAR and Kinect sensors, running the ROS Noetic navigation stack.',
    ],
    points: [
      'Power button that connects the page to the robot over WebSocket (rosbridge suite)',
      'Live camera stream from the robot via web_video_server',
      'Minimap with the robot’s live pose; double-click for a full-screen map and to set navigation goals',
      'Keyboard driving (W/A/S/D, Shift for speed) and an on-screen joystick',
      'Animated robot emotions: happy, excited, bored, angry and more',
      'Tested end to end with the MR-ROBOT Gazebo simulation and ROS Noetic navigation',
    ],
    stack: 'ROS Noetic · rosbridge · WebSocket · web_video_server · JavaScript · HTML/CSS · Gazebo',
    media: { image: 'mr-gui.jpg' },
    gallery: [
      { image: 'mr-gui-map.jpg', caption: 'Full-screen map: double-click anywhere to send the robot a navigation goal.' },
      { image: 'mr-flow.jpg', caption: 'Flow of control: IP input, loading the components, then joystick, navigation goals, live video, game controls and emotions.' },
      { image: 'mr-sim.jpg', caption: 'The MR-ROBOT Gazebo simulation the interface was tested against.' },
      { video: 'mr-eyes.mp4', poster: 'mr-eyes.jpg', caption: 'One of the robot’s animated “emotions” shown by the interface.' },
    ],
    links: [['Code', 'https://github.com/atom-robotics-lab/MR-ROBOT-gui'], ['MR-ROBOT', 'https://github.com/atom-robotics-lab/MR-Robot']],
  },

  {
    id: 'tri-bot',
    title: 'Tri-bot: stair-climbing robot', team: true,
    area: 'hardware', org: 'A.T.O.M Robotics Lab', when: '2024',
    result: 'Climbs stairs, crosses obstacles, shoots balls',
    description: 'A robot on 3D-printed tri-star wheels that can climb stairs, drive over obstacles like bricks and shoot balls, controlled over a Flysky RC link with Arduino-based electronics. Built as a team project at the A.T.O.M Robotics Lab.',
    overview: ['Tri-star wheels let a small robot roll on flat ground and climb stairs and obstacles. The wheels are 3D-printed, the electronics are built around Arduino, and the robot is driven over a Flysky RC link. Built as a team project at the A.T.O.M Robotics Lab.'],
    points: ['3D-printed tri-star wheels for stair climbing', 'Obstacle crossing and a ball-shooting mechanism', 'Arduino electronics with Flysky RC control'],
    stack: 'Arduino · 3D printing · Flysky RC · Mechanical design',
    media: { image: 'tribot.jpg', badge: 'real' },
    links: [['Code', `${GH}/Tri-bot`]],
  },
  {
    id: 'iris',
    title: 'I.R.I.S: smart glasses for the visually impaired', team: true,
    area: 'hardware', tags: ['software'], org: 'Team project', when: '2025',
    result: 'Low-cost computer-vision navigation aid',
    description: 'Affordable computer-vision smart glasses to help visually impaired people with daily navigation. More than 80% of visually impaired people in India lack access to even basic aids like white canes, so the project aims for a low-cost alternative to ultrasonic smart aids. Team project.',
    overview: ['I.R.I.S (Intelligent Recognition and Integrated Support system) is a set of computer-vision smart glasses to assist visually impaired people with daily navigation. In India, more than 80% of visually impaired people do not have access to basic aids like white canes, and smart ultrasonic alternatives are even rarer, so the goal was an affordable design. Team project.'],
    points: ['Computer-vision smart glasses for daily navigation', 'Designed around cost and accessibility'],
    stack: 'Python · C++ · Computer vision',
    media: { image: 'iris.jpg', badge: 'real' },
    youtube: 'MlP2SPaX50A',
    links: [['Watch the video', 'https://youtu.be/MlP2SPaX50A'], ['Code', `${GH}/IRIS_2`]],
  },
  {
    id: 'safe-tts',
    title: 'Safe multilingual TTS with emotion and ambience',
    area: 'software', org: 'RefactorQ (ML intern)', when: '2025',
    result: 'Four ambience-driven voice personas, in real time',
    description: 'During my ML internship at RefactorQ I built a safe multilingual text-to-speech system on ElevenLabs Multilingual v2. Hugging Face pipelines filter toxic content after automatic language detection, recognize emotion and classify ambience zero-shot, and the result drives voice modulation across four personas. Deployed on Gradio with live latency, RAM, CPU and GPU tracking.',
    overview: [
      'A text-to-speech system that is safe by default and expressive. Input text first goes through automatic language detection (deep-translator) so toxicity filtering works across languages.',
      'Hugging Face Transformers pipelines then handle toxicity filtering, emotion recognition and zero-shot ambience classification. The detected emotion and ambience map to dynamic voice modulation across four ambience personas, synthesized with ElevenLabs Multilingual v2. It ships as a Gradio app with real-time latency, RAM, CPU and GPU tracking.',
    ],
    points: ['ElevenLabs Multilingual v2 synthesis', 'Language detection before toxic-content filtering', 'Emotion recognition and zero-shot ambience classification', 'Gradio deployment with real-time resource monitoring'],
    stack: 'Hugging Face Transformers · ElevenLabs · deep-translator · Gradio · Python',
    media: { image: 'tts.jpg' },
    youtube: 'kp7l7q2lv8o',
    links: [['Watch the demo', 'https://youtu.be/kp7l7q2lv8o']],
  },


];

export const pageOf = (p) => p.page || `/projects/${p.id}/`;
