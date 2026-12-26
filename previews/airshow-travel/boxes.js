/* Words copied from the live site on 26 December 2026: the Driving or public transport box (travel-choice.js)
   and the leaving plan (getting-home.html). */
window.TBOX={sides:[
 {
  "key": "drive",
  "name": "Driving",
  "sub": "Your own car, parking or park and ride",
  "good": [
   [
    "You set your own times",
    "Leave home when it suits you, and head off early if the little ones have had enough."
   ],
   [
    "Room for all your kit",
    "Chairs, a coolbox and a picnic go in the boot, which saves buying food at the show."
   ],
   [
    "A full car shares the cost",
    "Fuel and parking are split between everyone, so four or five of you can travel cheaply."
   ],
   [
    "Easier with young children",
    "The car is somewhere to keep the pushchair, spare clothes and a place to sit them down."
   ]
  ],
  "think": [
   [
    "Parking costs",
    "It can be a fair bit on top of your ticket, and many shows ask you to book it ahead."
   ],
   [
    "The queue to leave",
    "Getting in can be slow. Getting out is slower, as everyone leaves at once."
   ],
   [
    "Road closures",
    "Seafront roads are often shut on show days, so you may park a good walk away."
   ],
   [
    "Someone has to drive home",
    "It is a long day in the sun, so think about who is driving and take a break if you need one."
   ]
  ]
 },
 {
  "key": "public",
  "name": "Public transport",
  "sub": "Train, bus, coach or a shuttle from the station",
  "good": [
   [
    "No parking to find or pay for",
    "You step off and walk in. This can be a real saving for one or two people."
   ],
   [
    "You miss the car park queue",
    "While the cars are still waiting to get out, you can be on your way home."
   ],
   [
    "Great for seaside shows",
    "The station is usually in the town, a short walk from the seafront."
   ],
   [
    "Railcards and group tickets",
    "A Family and Friends Railcard or a group ticket can bring the fare right down."
   ],
   [
    "Nobody is the driver",
    "Everyone gets to relax on the way home, which is lovely after a full day."
   ]
  ],
  "think": [
   [
    "You carry what you bring",
    "Pack light. A folding chair and a rucksack are about the limit on a busy train."
   ],
   [
    "Busy straight after the flying",
    "Trains and buses fill up fast at the end. Waiting half an hour can make it much calmer."
   ],
   [
    "The last way home",
    "Check your last train or bus before you set off, and take a screenshot of the times."
   ],
   [
    "Sundays and engineering works",
    "Weekend timetables can be thinner, so please check close to the day."
   ],
   [
    "Airfields can be far from a station",
    "Look for a shuttle bus, as some shows run one and some don't."
   ]
  ]
 }
],
picks:[
 [
  "A full car of four or five",
  "drive",
  "I would look at driving first. A full car is usually the cheapest way per person, as the fuel and parking are shared."
 ],
 [
  "One or two of us",
  "public",
  "I would look at the train or bus first. For one or two people it often costs less than fuel and a parking space."
 ],
 [
  "Lots of kit and a picnic",
  "drive",
  "The car makes this easy. Everything goes in the boot and stays there until you want it."
 ],
 [
  "A seaside show",
  "public",
  "I would try public transport here. The station is usually in the town and the seafront roads are closed anyway."
 ],
 [
  "Young children",
  "both",
  "Either can work for you. The car gives you a base and somewhere for the pushchair. The train saves them a long sit in the queue to get out."
 ],
 [
  "I really don't like queues",
  "public",
  "Public transport misses the car park queue. Park and ride sits somewhere in between, and that might work for you too."
 ]
],
leave(s) {
  let h = '', lead = '', steps = [];
  if (s.how === 'camp') {
    h = 'No rush. Enjoy the quiet end';
    lead = 'You have the best seat in the house for the end of the day. Nobody needs to hurry anywhere.';
    steps = ['Stay for the finale and anything that departs afterwards.', 'Wander the static show and the stalls while the car parks empty.', 'Head back when you are ready, not when everyone else is.'];
  } else if (s.how === 'train') {
    if (s.wait === 'finale') { h = 'Check the finale fits your last train';
      lead = 'Look at the finish time and your last train side by side. If the gap is under an hour, I would advise watching the second to last display and then going.'; }
    else if (s.wait === 'after') { h = 'Stay late only if a later train runs';
      lead = 'The quiet end of the day is lovely, but it is no good if the last train has gone. Only stay on if there is a service at least an hour after the finale.'; }
    else { h = 'Leave before the finale and beat the platform crowd';
      lead = 'With nothing to wait for, you can walk out during the last display and be on a quiet platform before the rush arrives.'; }
    steps = ['Screenshot your last two trains or buses in the morning.', 'Work backwards: walk or shuttle time plus twenty minutes for crowds.', 'Set a phone alarm for the time you need to start walking.'];
  } else if (s.how === 'pr') {
    if (s.wait === 'finale') { h = 'Watch the finale, then wait out the first rush';
      lead = 'The bus queue is longest in the first half hour after the flying ends. Have a look round the stalls, grab a drink, then join the queue once it has shrunk.'; }
    else if (s.wait === 'after') { h = 'Stay late and take a quiet bus';
      lead = 'This will work well for you. By the time the aircraft are parked up the queue is short, but check the time of the last bus back first.'; }
    else { h = 'Go before the finale for an empty bus';
      lead = 'If you are not waiting for anything, catching a bus during the last display is the quickest way back to your car.'; }
    steps = ['Ask in the morning when the last bus back leaves.', 'Check where the evening pickup point is, as it can move.', 'Keep a warm layer for the queue.'];
  } else if (s.how === 'taxi') {
    h = 'Book your pickup for an hour after the finale';
    lead = s.wait === 'nothing' ? 'If you would rather go early, book a pickup during the last display instead. Either way, avoid the ten minutes after the finale, when the roads by the gate are jammed.' : 'The roads around the gate are jammed straight after the flying. A pickup an hour later is easier for your driver and for you.';
    steps = ['Book a week or two ahead and confirm on the morning.', 'Pick a meeting point away from the main gate, like a pub or village hall.', 'Save two other taxi numbers in case your car is held up.'];
  } else {
    if (s.wait === 'nothing') { h = 'Leave during the last display';
      lead = 'Pack up during the second to last display, watch the last one standing near the exit and be out of the field before the rush.'; }
    else if (s.wait === 'after') { h = 'Stay an hour and drive out easy';
      lead = 'This is what I do. Watch the aircraft taxi in, walk the static show, then stroll back to a half empty car park.'; }
    else { h = 'Watch the finale, then stay an hour';
      lead = 'There is no point rushing for the car straight after the finale. You will only sit still in the field. Give it an hour and you drive straight out.'; }
    steps = ['Photograph where you parked in the morning.', 'Keep drinks and snacks in the car for the queue.', 'Check a traffic map before you set off for home.'];
  }
  let extra = '';
  if (s.who === 'kids') {
    if (s.how === 'car' && s.wait === 'finale') { h = 'Watch the finale from near the exit'; lead = 'With little ones, the walk back and the queue are the hard part. Move your chairs nearer the exit for the last display, then go straight after the finale, or stay an hour if they still have energy.'; }
    extra = 'Your child’s ears are delicate, so try to protect them as much as possible, especially if anything departs after the show. Toilet stop before you leave, and keep one snack hidden for the walk back.';
  } else if (s.who === 'older') {
    extra = 'The walk back is often longer than it felt in the morning. I would suggest leaving a little earlier, or waiting until the crowds have gone so you can take it slowly. If you need accessible parking or transport, check the show page for where it is.';
  } else if (s.who === 'friends') {
    extra = 'Agree a meeting point and a time for going home, not just for the day. Groups split up on the way out more than at any other time.';
  } else {
    extra = 'On your own you can be flexible. Keep 30% on your phone for the trip home and you can change the plan as the day goes.';
  }
  return {h, lead, steps, extra};
}};
