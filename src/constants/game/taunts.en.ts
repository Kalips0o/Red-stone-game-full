type TauntSituation = 'open' | 'empty' | 'finish' | 'wounded' | 'ahead' | 'idle'
type TauntBank = Record<TauntSituation, string[]>

export const TAUNTS_EN: Record<number, TauntBank> = {
  0: {
    open: [
      'The swamp is quiet, {name}. So is your first turn. Even the frogs yawned.',
      'Hello, {name}. I have been standing here since morning. You just arrived and already look unsure.',
      'Clean board, {name}. We can start. I can wait. Nails are patient.',
      'First turn, {name}. Take your time. I am not going anywhere.',
    ],
    empty: [
      '{name}, nothing in front of me. Even the mosquitoes sat closer to you. They were bored too.',
      'No one on the board, {name}. I would have played someone already. For manners.',
      'You keep everything in hand, {name}. The board is still open. Proud, but open.',
      'Not a single card, {name}. A bold way to begin. A foolish one too.',
    ],
    finish: [
      '{name}, you are on your last breath. I can hear it through the reeds.',
      'A little more, {name}, and the fight ends itself. I will not even lift a nail.',
      'Hold on, {name}. Though holding on is late, and surrender is early. Awkward.',
      '{name}, you sway harder than the reeds. The reeds at least do it with style.',
    ],
    wounded: [
      'A scratch, {name}. I have more nails in me than you have in your plan.',
      'Do not smile yet, {name}. I am still standing. Crooked, but standing.',
      'It hurts, of course. But I stand better than you walk.',
      '{name}, cracks suit me. Continue if you want a collection.',
    ],
    ahead: [
      '{name}, my row is longer. See for yourself. I will wait while you count.',
      'The board is already mine, {name}. You have the edge left, and a little shame.',
      'My planks sat comfortably. Yours are cramped even in theory.',
      'The field is taken, {name}. Find another square. Or another game.',
    ],
    idle: [
      'I wait, {name}. I can wait a long time. Nails do not hurry.',
      'Quiet turn, {name}. Even the swamp did not stir. The swamp is politer.',
      'Did you really decide that, {name}? Well... bold.',
      'Interesting choice, {name}. Debatable. Like soup made of silt.',
      'Go on, {name}. I am curious how this ends. Usually with me.',
    ],
  },
  1: {
    open: [
      'Hee-hee, {name}. First turn, and the board is still empty. I already hid your confidence.',
      '{opponent} is already here, {name}. And you have not even begun. Interns do not stall like that.',
      '{name}, I am an intern, and you are already stalling. Awkward. Even for me.',
      'The cave is open, {name}. Come in. Just do not cry when I giggle.',
    ],
    empty: [
      '{name}, empty board. I barely have anything left to spoil. Barely.',
      'No creatures, {name}? Hee-hee. Brave, leaving the hero like that. And very convenient.',
      'The field is mine, {name}. Cards in hand will not save the burrow. Or you.',
      'Empty, {name}. I would hang a surrender sign, but you have not surrendered. Yet.',
    ],
    finish: [
      '{name}, little health left. A bit more, and I giggle you down.',
      'A couple more hits, {name}, and this fight ends. I will not even cry. Hee-hee.',
      '{name}, you can barely stand. I can see it. And I like it.',
    ],
    wounded: [
      'A scratch, {name}. I am still giggling. Louder than you celebrate.',
      'Do not celebrate, {name}. Interns surrender poorly. Especially the mean ones.',
      '{name}, even wounded I still bite. And giggle. Combo.',
    ],
    ahead: [
      '{name}, I have more cards. Count them yourself. On your fingers, if needed.',
      'The field is mine, {name}. Your row is already failing. Like your plan.',
      '{name}, my creatures hold the board. You are cramped. I am amused.',
    ],
    idle: [
      'Even an intern reads you, {name}. Awkward. Hee-hee.',
      '{name}, is that your best turn against {opponent}? I expected worse. I got this.',
      'Hee-hee, {name}. I break plans like that from the burrow, without even climbing out.',
      'Cute turn, {name}. Pity I already hid the answer in my sleeve. And in the burrow.',
    ],
  },
  2: {
    open: [
      'Production is already smoking, {name}. And you have not played a card. Classic.',
      '{opponent} is already here, {name}. The pipeline is as red as my eyes. And your status.',
      '{name}, first turn and the board is empty. Deploy will not drop itself. I will help.',
    ],
    empty: [
      '{name}, empty board. I call that fallen production. And your career.',
      'No creatures, {name}? Heh. Brave, leaving the hero like that. We will read the logs later.',
      'The field is mine, {name}. Cards in hand will not lift production. Not even with prayer.',
    ],
    finish: [
      '{name}, almost no health. One more crooked deploy, and that is it.',
      'A couple more hits, {name}, and the pipeline finishes you. No rollback.',
      '{name}, you can barely stand. I can smell it. Smells like a Friday release.',
    ],
    wounded: [
      'A scratch, {name}. I have survived worse in production. And screamed louder.',
      'Do not grin yet, {name}. The horns are still on. So is the pipeline.',
      '{name}, even a wounded goblin still bites. Especially when production is red.',
    ],
    ahead: [
      '{name}, I have more cards. Read the logs. It is all written there.',
      'The field is mine, {name}. Your row is already failing. Like your deploy.',
      '{name}, my beasts hold the board. You are cramped. I am warm from the fire.',
    ],
    idle: [
      'The pipeline is already red, {name}. And you dropped it. You are welcome.',
      '{name}, is that your best turn against {opponent}? I drop turns like that with my teeth.',
      'Heh, {name}. I break a turn like that without even checking monitoring.',
      'You burn nicely, {name}. Almost like production on a Friday night.',
    ],
  },
  3: {
    open: [
      'I already stole your tempo, {name}. No need to hurry the cards. I will steal those too.',
      '{name}, empty first turn. How generous. I like that.',
      '{opponent} is already smiling, {name}. Things usually vanish after that. Chances too.',
    ],
    empty: [
      '{name}, empty board. I have nothing left to steal but the fight. I will start there.',
      'No creatures, {name}? Then I will take the battle itself. Thank you for the open door.',
      'The field is free, {name}. You left it like a purse on a bench.',
    ],
    finish: [
      '{name}, little health left. Only the last piece remains to steal. Do not fidget.',
      'A little more, {name}. I am almost done. Pretty. Almost a pity.',
      '{name}, you can barely stand. I am smiling. That is professional.',
    ],
    wounded: [
      'A scratch, {name}. I smile even with it. Especially with it.',
      'Do not celebrate, {name}. Elves lose poorly. And steal well.',
      '{name}, wounded I am only meaner and quicker. Unlucky twice.',
    ],
    ahead: [
      '{name}, my row is longer. I simply took extra. As always.',
      'The field is mine, {name}. Your board is already someone else’s. Mine, to be precise.',
      '{name}, my cards hold the table. Yours are still in the sleeve. Not for long.',
    ],
    idle: [
      'Cute turn, {name}. Pity I have seen better. And stolen better.',
      '{name}, did you really think I was not waiting for that? How sweet.',
      'Weak, {name}. I would not even steal a plan like that. Almost.',
      'I winked, {name}. Check your pockets. And the board.',
    ],
  },
  4: {
    open: [
      'Lightning is faster than you, {name}. The first turn already proved it. The second will hurt more.',
      '{name}, empty board. I had time to yawn, strike, and call it a masterclass.',
      '{opponent} is here, {name}. So is the storm. You are still thinking.',
    ],
    empty: [
      '{name}, empty board. Lightning loves open ground. And open heroes.',
      'No creatures, {name}? Then the bolt goes straight to the hero. Convenient.',
      'The field is mine, {name}. Cards in hand will not ground the strike. I checked.',
    ],
    finish: [
      '{name}, little health left. The next spark will be the last. I will not even apologize.',
      'A couple more hits, {name}. The storm is already over you. An umbrella will not help.',
      '{name}, you can barely stand. I hear it in the crackle. Pleasant sound.',
    ],
    wounded: [
      'A scratch, {name}. Lightning only gets meaner. So do I.',
      'Do not celebrate, {name}. The bolt is not finished. Neither am I.',
      '{name}, a wounded gremlin strikes more often. That is not a bug. That is character.',
    ],
    ahead: [
      '{name}, my board is thicker. Count the bolts. If you can.',
      'The field is mine, {name}. Your row is already smoking. Pretty.',
      '{name}, my creatures hold the board. You are cramped and hot. I am fine.',
    ],
    idle: [
      'Weak spark, {name}. I wanted a bolt and got a fizzle. The masterclass is still mine.',
      '{name}, even thunder would miss a turn like that. I noticed. And laughed.',
      'Weak, {name}. Lightning is smarter. So am I, but lightning at least does not argue.',
      'Fizzle, {name}. Play like that again and I will start charging for the lesson.',
    ],
  },
  5: {
    open: [
      'Standup has begun, {name}. Your status is already red. The agenda is short.',
      '{name}, empty first turn. You already missed the date. Congratulations, that is a record.',
      '{opponent} opened the meeting, {name}. Agenda: your defeat. No coffee.',
    ],
    empty: [
      '{name}, empty board. That is not a blocker. That is a failed sprint. And character.',
      'No creatures, {name}? Then I close the task myself. As always.',
      'The field is mine, {name}. Cards in hand will not move the deadline. Neither will the clock.',
    ],
    finish: [
      '{name}, little health left. The final status is already being written. In ink, not hope.',
      'A little more, {name}. The clock does not wait. Neither do I. Especially I.',
      '{name}, you can barely stand. Retro will be short. And unpleasant.',
    ],
    wounded: [
      'A scratch, {name}. Risk accepted. The date is still mine.',
      'Do not celebrate, {name}. The project is not closed. You almost are.',
      '{name}, wounded I run the meeting harder. The smile stays the same.',
    ],
    ahead: [
      '{name}, my row is longer. That is called resource. You do not have it.',
      'The field is mine, {name}. Your board is out of scope. So is your plan.',
      '{name}, my cards hold the table. Your plan is off schedule. And out of chances.',
    ],
    idle: [
      '{name}, the date is already broken. Only the board remains. And your pride.',
      'Status red, {name}. That is not risk. That is you playing badly.',
      'Weak turn, {name}. It will not make the report. It will make the memory.',
      'Tick-tock, {name}. The sand falls. So do your chances.',
    ],
  },
  6: {
    open: [
      'I look down, {name}. There is not much to look at yet. Pity.',
      '{name}, empty first turn. How predictable. How cute.',
      '{opponent} is already here, {name}. You may begin trying. I will wait out of courtesy.',
    ],
    empty: [
      '{name}, empty board. Explaining this is almost embarrassing. But I will: you are open.',
      'No creatures, {name}? Courage without taste. Like soup without salt.',
      'The field is mine, {name}. Cards in hand will not raise you. I checked on others.',
    ],
    finish: [
      '{name}, little health left. Finishing this is already courtesy. Do not thank me.',
      'A couple more hits, {name}. I will not even hurry. No need.',
      '{name}, you can barely stand. That was expected. Almost dull.',
    ],
    wounded: [
      'A scratch, {name}. Do not confuse it with a chance. A chance looks different.',
      'Do not celebrate, {name}. I have not even stooped to anger. Only to boredom.',
      '{name}, wounded I am still above you. That is not boasting. That is geometry.',
    ],
    ahead: [
      '{name}, my board is stronger. That is not luck. That is level. Yours is still homework.',
      'The field is mine, {name}. Your row looks like homework. Diligent, but homework.',
      '{name}, my creatures hold the board. You are cramped and ashamed. I am comfortable.',
    ],
    idle: [
      'Cute, {name}. For your level, even diligent. Almost touching.',
      '{name}, I unpack a turn like that out of politeness. Then I forget it.',
      'Weak, {name}. I wanted resistance, not a gesture. I got the gesture.',
      'Continue, {name}. I like watching you try. From a distance.',
    ],
  },
  7: {
    open: [
      'The board is mine, {name}. You are a guest, and not for long. The roses already opened.',
      '{name}, empty first turn. A team does not start like that. Guests sometimes do.',
      '{opponent} is already leading the fight, {name}. You are still gathering yourself. Cute. Late.',
    ],
    empty: [
      '{name}, empty board. Leads do not leave a field like that. Prey does.',
      'No creatures, {name}? Then the review will be short. And thorny.',
      'The field is mine, {name}. A hand of cards will not replace character. Or thorns.',
    ],
    finish: [
      '{name}, little health left. Next I simply close the question. With petals.',
      'A little more, {name}. This fight is already not yours. It is mine. Like the garden.',
      '{name}, you can barely stand. I see it across the whole row. And I smile.',
    ],
    wounded: [
      'A scratch, {name}. Leads do not fall from that. Roses might. I do not.',
      'Do not celebrate, {name}. I still hold the whole board. And your hope on a leash.',
      '{name}, wounded I cut plans faster. Thorns like haste.',
    ],
    ahead: [
      '{name}, my row is stronger. That is what control looks like. And a good garden.',
      'The field is mine, {name}. Your board has no character. Like an empty flowerbed.',
      '{name}, my creatures hold the board. You have nowhere left to grow. Only down.',
    ],
    idle: [
      'I cut a plan like that in review, {name}. Along with the self-esteem.',
      '{name}, your board has no character. This fight is not yours. Smile while you can.',
      'I look at your whole row, {name}. There is little threat there. Plenty of hope. Wasted.',
      'Petal by petal, {name}. You will not even notice the garden closing.',
    ],
  },
  8: {
    open: [
      'The foundation is already cracking, {name}. You have not even begun to build. Convenient.',
      '{name}, empty first turn. I put a cross on a drawing like that. And a tower on top.',
      '{opponent} has already laid the fortress, {name}. You set the first stone aside. Classic.',
    ],
    empty: [
      '{name}, empty board. Emptiness is a poor load-bearing element. So is your plan.',
      'No creatures, {name}? Then the tower falls straight onto the hero. I will wait for the sound.',
      'The field is mine, {name}. Cards in hand will not hold the roof. I tested it on you.',
    ],
    finish: [
      '{name}, little health left. The structure has already folded. It falls beautifully.',
      'A couple more hits, {name}. The collapse will be clean. Almost architectural.',
      '{name}, you can barely stand. I hear the support crack. Pleasant sound.',
    ],
    wounded: [
      'A scratch, {name}. A fortress does not fall from a crack. You might.',
      'Do not celebrate, {name}. I still hold the vault. And your tower in my sights.',
      '{name}, wounded I build harder. From your mistakes, as usual.',
    ],
    ahead: [
      '{name}, my board holds the load. Yours does not. Physics, not spite.',
      'The field is mine, {name}. Your row has already sagged. Like your drawing.',
      '{name}, my creatures hold the board. You have nowhere to set a support. Except your head.',
    ],
    idle: [
      'Your board is a draft, {name}. I make ruins from those. Pretty ones.',
      '{name}, I unpack a plan like that before your turn. Time saved.',
      'Weak, {name}. Your battle architecture does not hold. It does fall with style.',
      'One more stone, {name}. The tower is almost ready. Guess who it faces.',
    ],
  },
  9: {
    open: [
      'Ticket opened, {name}. Subject: your defeat. Priority: high. Coffee: cold.',
      '{name}, empty first turn. The ticket is already in progress. You are still in queue.',
      '{opponent} is on the line, {name}. The wait is over. The fight is not. Hold a little longer.',
    ],
    empty: [
      '{name}, empty board. Reproducing the defeat will be easy. I will attach the steps.',
      'No creatures, {name}? Then I close the hero without comments. Like a bug.',
      'The field is mine, {name}. Cards in hand will not cancel the ticket. I already tried.',
    ],
    finish: [
      '{name}, little health left. Only the ticket remains to close. Status almost resolved.',
      'A little more, {name}. Escalation is no longer needed. You are falling anyway.',
      '{name}, you can barely stand. I did not even put the coffee down. No need.',
    ],
    wounded: [
      'A scratch, {name}. That is not a fix. That is a pause. The ticket is still open.',
      'Do not celebrate, {name}. I close boards faster than you type “help”.',
      '{name}, wounded I am only calmer. The coffee is still cold.',
    ],
    ahead: [
      '{name}, my row is longer. The queue is already on my side. You are last in it.',
      'The field is mine, {name}. Your board went to backlog. Forever.',
      '{name}, my creatures hold the board. You are answered with a refusal. Politely.',
    ],
    idle: [
      '{name}, a ticket for your defeat is already in progress. Please do not hang up.',
      'Please hold, {name}. I will close your board now. And the call.',
      '{name}, this is not a bug. This is you playing badly. Reproducible.',
      'Status: in progress, {name}. Assignee: me. Result: you lost.',
    ],
  },
  10: {
    open: [
      'Sit down, {name}. The sprint is already mine. You are in the backlog, not at the table.',
      '{name}, empty first turn. Even an intern is not this slow. Wait. You are slower.',
      '{opponent} already signed the release, {name}. You are still thinking. Funny and sad.',
    ],
    empty: [
      '{name}, empty board. I can close the hero at once. No code review.',
      'No creatures, {name}? Then the snout goes straight to production. Don’t sulk. It’s a hotfix.',
      'The field is mine, {name}. Cards in hand are not a defense. They are tech debt.',
    ],
    finish: [
      '{name}, little health left. A little more, and I wipe my snout on your resume.',
      'A couple more hits, {name}. Then I can snort and forget your name in Jira.',
      '{name}, you can barely stand. I did not even leave the director’s chair. No need to dirty the hooves.',
    ],
    wounded: [
      'A scratch, {name}. The fat is thick. Your release plan is thin.',
      'Do not snort with joy yet, {name}. I am still hungry. And angry.',
      '{name}, wounded I am only meaner. And my jokes get worse. For you.',
    ],
    ahead: [
      '{name}, my row is longer. Your board already looks like fallen production.',
      'The field is mine, {name}. You were left the edge and a little shame. Eat.',
      '{name}, my creatures hold the board. Yours did not even get to squeal.',
    ],
    idle: [
      '{name}, you play so slowly I might fire myself out of boredom.',
      'Weak, {name}. I have seen smarter juniors. At least they did not smile.',
      '{name}, this is not a duel. This is acceptance. Guess who fails.',
      'One more turn, {name}. A Friday release forgives nothing. Neither do I.',
    ],
  },
}
