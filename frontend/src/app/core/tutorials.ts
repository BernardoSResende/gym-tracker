/**
 * Exercise tutorials: start/end illustrations plus setup, execution and common-mistake cues.
 * Illustrations: Everkinetic (everkinetic.com, Greg Priday), CC BY-SA 4.0, see public/exercises/LICENSE.md.
 * Some machines have no exact drawing; `imageNote` says how the drawing differs from the machine.
 */
export interface Tutorial {
  image?: string;           // everkinetic id; files are /exercises/ek-<id>-start.webp and -end.webp
  imageNote?: string;
  machine: string;          // what to look for in the gym
  muscles: string;
  setup: string[];
  execution: string[];
  mistakes: string[];
  breathing?: string;
}

const T: Record<string, Tutorial> = {
  'Machine Chest Press': {
    image: '0066', machine: 'Seated machine with two handles at chest height that you push forward (often labelled "Chest Press").',
    muscles: 'Chest, front shoulders, triceps',
    setup: ['Set the seat so the handles line up with the middle of your chest, not your neck.', 'Pull your shoulder blades back and down and keep them pinned to the pad.', 'Feet flat on the floor, grip just outside shoulder width.'],
    execution: ['Push the handles forward until your arms are almost straight.', 'Lower under control for ~2 seconds until you feel a stretch across the chest.', 'Pause briefly, then press again.'],
    mistakes: ['Shoulders rolling forward at the end of each rep.', 'Seat too high, which turns it into a shoulder exercise.', 'Bouncing out of the bottom.'],
    breathing: 'Breathe in as you lower, out as you press.',
  },
  'Incline Machine Press': {
    image: '0084', machine: 'Chest press machine with an inclined back pad and handles that move up and forward. A Smith machine with an incline bench (30°) also works.',
    muscles: 'Upper chest, front shoulders, triceps',
    setup: ['Adjust the seat so the handles start around upper-chest / collarbone height.', 'Shoulder blades back and down, chest up.'],
    execution: ['Press up and forward until arms are almost straight.', 'Lower slowly until the handles are level with your upper chest.'],
    mistakes: ['Lifting your hips or arching hard to move more weight.', 'Flaring elbows straight out to the sides; keep them ~45–60° from the body.'],
    breathing: 'In on the way down, out on the press.',
  },
  'Pec Deck': {
    image: '0047', imageNote: 'Drawing shows the elbow-pad version; the handle version works the same way with straighter arms.',
    machine: 'Seated "butterfly" machine with two arms that swing together in front of your chest (often the same machine as the Reverse Pec Deck).',
    muscles: 'Chest',
    setup: ['Seat height so the handles are at chest level.', 'Set the arms so you feel a stretch in the chest at the start, not in the front of the shoulder.', 'Keep a slight, fixed bend in the elbows.'],
    execution: ['Bring the handles together in a wide arc, like hugging a tree.', 'Squeeze for one second when they meet.', 'Open slowly back to the stretch.'],
    mistakes: ['Bending and straightening the elbows (turns it into a press).', 'Going so far back it hurts the shoulder.'],
  },
  'Machine Shoulder Press': {
    image: '0003', machine: 'Seated machine with handles beside your head that you press overhead ("Shoulder Press").',
    muscles: 'Shoulders (front and side), triceps',
    setup: ['Seat height so the handles start around chin or ear level.', 'Back flat against the pad, feet planted.'],
    execution: ['Press straight up until your arms are almost locked.', 'Lower under control back to chin level.'],
    mistakes: ['Arching the lower back off the pad.', 'Cutting the range short at the bottom.', 'Shrugging the shoulders up to the ears.'],
    breathing: 'Out as you press, in as you lower.',
  },
  'Cable Lateral Raise': {
    image: '0018', imageNote: 'Drawing shows dumbbells; on the cable do one arm at a time with the same arm path.',
    machine: 'Cable station with the pulley set at the lowest position and a single handle. A lateral raise machine is a fine substitute.',
    muscles: 'Side shoulders',
    setup: ['Stand side-on to the cable, holding the handle with the far hand so the cable crosses in front of (or behind) your body.', 'Slight bend in the elbow, lean a little away from the machine holding the frame.'],
    execution: ['Raise your arm out to the side, leading with the elbow, until it reaches shoulder height.', 'Lower slowly, keeping tension at the bottom.'],
    mistakes: ['Swinging your body to start the rep.', 'Shrugging (the trap takes over).', 'Raising above shoulder height.'],
  },
  'Reverse Pec Deck': {
    image: '0035', imageNote: 'Drawing shows a cable version of the same movement; on the machine you sit facing the pad.',
    machine: 'Same machine as the Pec Deck, sitting the other way round with your chest against the pad.',
    muscles: 'Rear shoulders, upper back',
    setup: ['Sit facing the pad, chest against it; handles at shoulder height.', 'Set the handles all the way forward; use the neutral (vertical) grip if available.'],
    execution: ['Sweep your arms out and back in a wide arc until they are in line with your body.', 'Pause, then return slowly.'],
    mistakes: ['Squeezing the shoulder blades hard together (turns it into a back exercise).', 'Bending the elbows more as you pull.', 'Using momentum.'],
  },
  'Lat Pulldown': {
    image: '0096', imageNote: 'Drawing shows the close-grip handle; for this one use the long bar with a grip a bit wider than your shoulders.',
    machine: 'Seated cable station with a thigh pad and a long bar hanging overhead.',
    muscles: 'Lats, upper back, biceps',
    setup: ['Lock your thighs under the pad.', 'Grab the long bar a little wider than shoulder width, palms facing away.', 'Lean back slightly (~10–15°), chest up.'],
    execution: ['Pull your elbows down towards your ribs until the bar reaches your upper chest.', 'Control it back up to a full stretch with arms straight.'],
    mistakes: ['Leaning far back and rowing the weight.', 'Pulling the bar behind the neck.', 'Letting the weight yank your arms up quickly.'],
    breathing: 'Out as you pull down, in as you let it up.',
  },
  'Neutral-Grip Pulldown': {
    image: '0096', machine: 'Same pulldown station with the close-grip V handle (palms facing each other).',
    muscles: 'Lats, upper back, biceps',
    setup: ['Attach the V handle, lock your thighs under the pad.', 'Chest up, slight lean back.'],
    execution: ['Pull the handle to your upper chest, driving elbows down and back.', 'Let it rise slowly to a full stretch at the top.'],
    mistakes: ['Shortening the range at the top.', 'Rocking your body to move the weight.'],
  },
  'Chest-Supported Machine Row': {
    image: '0025', imageNote: 'Drawing shows the seated cable row; the machine version has a chest pad, so your torso stays still.',
    machine: 'Seated row machine with a pad for your chest and handles in front of you ("Seated Row" / "Row").',
    muscles: 'Upper back, lats, rear shoulders',
    setup: ['Adjust the seat so the handles are at lower-chest height.', 'Chest against the pad for the whole set.'],
    execution: ['Pull the handles back, driving your elbows behind you.', 'Squeeze your shoulder blades together for a second.', 'Return slowly until your arms are straight and shoulders reach forward.'],
    mistakes: ['Lifting the chest off the pad.', 'Shrugging up instead of pulling back.'],
  },
  'Seated Cable Row': {
    image: '0025', machine: 'Low cable station with a bench, foot platform and V handle.',
    muscles: 'Upper back, lats, biceps',
    setup: ['Feet on the platform, knees slightly bent.', 'Sit tall with the V handle, arms straight.'],
    execution: ['Pull the handle to your belly button, keeping your torso nearly upright.', 'Pause and squeeze the shoulder blades.', 'Let your arms extend fully forward, letting the shoulders reach.'],
    mistakes: ['Big torso swing back and forth.', 'Rounding the lower back at the stretch.'],
  },
  'Preacher Curl Machine': {
    image: '0236', machine: 'Seated machine with an angled arm pad in front of you and a curl handle.',
    muscles: 'Biceps',
    setup: ['Seat height so your armpits sit at the top of the pad.', 'Back of your arms flat on the pad.'],
    execution: ['Curl the handle up towards your shoulders.', 'Lower slowly until your arms are almost straight.'],
    mistakes: ['Lifting your elbows off the pad.', 'Dropping fast into the bottom, which stresses the elbow.'],
  },
  'Cable Curl': {
    image: '0212', machine: 'Cable station with the pulley at the bottom and a straight or EZ bar.',
    muscles: 'Biceps',
    setup: ['Stand close to the stack, feet hip-width, holding the bar with palms up.', 'Elbows by your sides.'],
    execution: ['Curl the bar up without moving your elbows forward.', 'Squeeze at the top, lower until your arms are straight.'],
    mistakes: ['Swinging the hips.', 'Elbows drifting forward as you curl.'],
  },
  'Triceps Pushdown': {
    image: '0205', machine: 'Cable station with the pulley at the top and a straight bar or rope.',
    muscles: 'Triceps',
    setup: ['Stand close, slight forward lean, elbows tucked to your sides.'],
    execution: ['Push down until your arms are fully straight.', 'Let the bar come up until your forearms pass horizontal, elbows staying still.'],
    mistakes: ['Elbows flaring out or moving forward.', 'Leaning over the bar and using bodyweight.'],
  },
  'Overhead Cable Triceps Extension': {
    image: '0177', imageNote: 'Drawing shows a kneeling version; standing facing away from the stack works the same way.',
    machine: 'Cable station with a rope attachment; pulley at head height or lower.',
    muscles: 'Triceps (long head)',
    setup: ['Hold the rope behind your head, face away from the stack, one foot forward.', 'Elbows pointing forward, close to your head.'],
    execution: ['Extend your arms forward/up until straight.', 'Let the rope go back behind your head for a deep stretch.'],
    mistakes: ['Elbows flaring wide.', 'Arching the lower back.'],
  },
  'Hack Squat': {
    image: '0123', machine: 'Angled sled machine where you stand with your back against a pad and shoulders under pads. Pendulum or Smith squat are fine substitutes.',
    muscles: 'Quads, glutes',
    setup: ['Back flat against the pad, shoulders under the shoulder pads.', 'Feet mid-platform, shoulder width, toes slightly out.', 'Release the safety handles before the first rep, and put them back after the last.'],
    execution: ['Bend your knees and sit down as deep as you can while keeping your back on the pad.', 'Drive through the whole foot to stand back up, not quite locking the knees.'],
    mistakes: ['Heels lifting off the platform.', 'Knees caving inwards.', 'Cutting depth short as the weight goes up.'],
    breathing: 'Big breath and brace before going down, exhale near the top.',
  },
  'Leg Press': {
    image: '0127', machine: 'Seated or reclined machine with a large foot platform you push away.',
    muscles: 'Quads, glutes',
    setup: ['Back and hips flat against the seat.', 'Feet shoulder width in the middle of the platform.', 'Unlock the safety handles.'],
    execution: ['Lower the platform until your knees are well bent, just before your lower back starts to lift off the seat.', 'Press back up through the whole foot without slamming into lockout.'],
    mistakes: ['Hips rolling off the seat at the bottom.', 'Locking the knees hard at the top.', 'Very short reps with too much weight.'],
  },
  'Smith Machine Romanian Deadlift': {
    image: '0118', imageNote: 'Drawing shows a free barbell; on the Smith machine the bar runs on rails but the movement is the same.',
    machine: 'Smith machine (barbell fixed in vertical rails). Set the safety stops around mid-shin.',
    muscles: 'Hamstrings, glutes, lower back',
    setup: ['Stand with feet hip-width under the bar, hold it just outside your thighs.', 'Unrack and stand tall, knees soft.'],
    execution: ['Push your hips back and slide the bar down your thighs, keeping your back flat.', 'Go until you feel a strong hamstring stretch (usually mid-shin).', 'Drive the hips forward to stand up.'],
    mistakes: ['Rounding the back to reach lower.', 'Squatting down instead of hinging at the hips.', 'Leaning back at the top.'],
    breathing: 'Breathe in and brace at the top, exhale as you stand up.',
  },
  'Seated Leg Curl': {
    image: '0119', machine: 'Seated machine with a pad on top of your thighs and a roller behind your lower legs.',
    muscles: 'Hamstrings',
    setup: ['Line your knees up with the machine’s pivot point.', 'Roller just above your heels, thigh pad tight.', 'Lean slightly forward for a bigger stretch.'],
    execution: ['Curl your heels down and back as far as you can.', 'Squeeze for a moment, then return slowly.'],
    mistakes: ['Lifting your hips off the seat.', 'Letting the weight snap back.'],
  },
  'Leg Extension': {
    image: '0142', machine: 'Seated machine with a roller in front of your lower shins.',
    muscles: 'Quads',
    setup: ['Knees in line with the pivot point, back against the pad.', 'Roller on the lower shin, just above the ankle.'],
    execution: ['Straighten your legs fully and pause for a second.', 'Lower slowly to about 90°.'],
    mistakes: ['Kicking the weight up.', 'Hips lifting off the seat.'],
  },
  'Standing Calf Raise': {
    image: '0282', machine: 'Standing machine with shoulder pads and a step for the balls of your feet. Leg press "calf press" is a substitute.',
    muscles: 'Calves',
    setup: ['Balls of the feet on the edge of the step, heels hanging off.', 'Knees straight but not locked.'],
    execution: ['Lower your heels as far as you can and hold the stretch 1 second.', 'Rise up as high as possible onto your toes and squeeze.'],
    mistakes: ['Bouncing at the bottom.', 'Half reps.', 'Bending the knees to help.'],
  },
  'Cable Crunch': {
    image: '0288', machine: 'High cable with a rope attachment; kneel facing the stack.',
    muscles: 'Abs',
    setup: ['Kneel a step away from the stack, hold the rope beside your head.', 'Hips stay still and high for the whole set.'],
    execution: ['Curl your ribcage towards your hips, rounding your spine.', 'Return slowly until you feel a stretch in the abs.'],
    mistakes: ['Sitting back on your heels (hips doing the work).', 'Pulling with the arms.'],
    breathing: 'Breathe out hard as you crunch.',
  },
  'Treadmill Walk (Incline)': { machine: 'Treadmill.', muscles: 'Cardio', setup: ['Set incline 8–12%, speed 4.5–6 km/h.'], execution: ['Walk tall without holding the rails.', 'Pace where you could still talk in full sentences (zone 2).'], mistakes: ['Hanging on the handrails, which removes most of the work.'] },
  'Stationary Bike': { machine: 'Upright or recumbent exercise bike.', muscles: 'Cardio', setup: ['Saddle height so your knee is slightly bent at the bottom of the pedal stroke.'], execution: ['Steady: easy-moderate resistance, conversational pace.', 'Intervals: 6–8 × 30 s hard / 90 s easy.'], mistakes: ['Saddle too low (knee pain).'] },
  'Elliptical': { machine: 'Elliptical / cross trainer.', muscles: 'Cardio', setup: ['Hold the moving handles lightly.'], execution: ['Smooth, steady rhythm at a conversational pace.'], mistakes: ['Leaning on the handles.'] },
  'Stair Climber': { machine: 'Stair climber / stepmill.', muscles: 'Cardio, glutes', setup: ['Start slow (level 3–5).'], execution: ['Upright posture, full steps, light touch on the rails.'], mistakes: ['Leaning on the rails with locked arms.'] },
  'Rowing Machine': { machine: 'Rowing ergometer.', muscles: 'Cardio, back, legs', setup: ['Feet strapped, damper around 3–5.'], execution: ['Drive with legs, then lean back slightly, then pull arms; return in reverse order.'], mistakes: ['Pulling with arms first.', 'Rounding the back.'] },
  'Running': { machine: 'Treadmill or outdoors.', muscles: 'Cardio', setup: ['Warm up with 5 min walking.'], execution: ['Easy pace you could talk at; short, quick steps.'], mistakes: ['Going too fast too soon.'] },
};

export const tutorialFor = (name: string): Tutorial | undefined => T[name];
export const videoSearchUrl = (name: string) =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(name + ' proper form')}`;
export const imageUrls = (t: Tutorial) =>
  t.image ? [`/exercises/ek-${t.image}-start.webp`, `/exercises/ek-${t.image}-end.webp`] : [];
