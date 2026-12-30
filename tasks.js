/* Cold Task Two: three more unseen tasks, one per arena. Every name, price, rule and date here is fictional
   (26 January is a real public holiday). The learner gets the one arena they neither practised nor met in
   Cold Task One. No answers are stored in this file: the answer key is in the assessor guide. */
window.COLD = {
  arenas: ['Work or trade', 'Study', 'Life administration'],
  lane: { W: 'Work or trade', S: 'Study', L: 'Life administration' },
  first: { W: 'Paper for a booklet job', S: 'Entry for Display Day', L: 'A noisy table fan' },
  tasks: {
    W: {
      code: 'CT2-W', lane: 'Work or trade', title: 'A parcel that must arrive',
      role: 'You help at Metro Hardware Store. It is Friday 22 January 2027, 3 pm.',
      ask: 'Write a booking note for the manager: the parcel weight, the courier service, the amount to bill and the arrival day. Then decide if your note is fit to hand over. Do not book anything.',
      sources: [
        { name: 'Courier rate card · 2025', lines: ['Standard: ₹50 a kg, 2 working days.'] },
        { name: 'Customer order · today', lines: ['12 door hinges and 4 door handles.', 'The parcel must reach me by Wednesday 27 January.'] },
        { name: 'Item sheet', lines: ['One hinge: 150 g.', 'One handle: 400 g.', 'Box and packing: 300 g.'] },
        { name: 'Courier rate card · January 2027', lines: ['Weight is rounded up to the next full kg.', 'Standard: ₹60 a kg, 3 working days.', 'Express: ₹95 a kg, 1 working day.', 'Book by 4 pm. Later bookings count from the next working day.', 'Working days: Monday to Saturday, not public holidays.'] },
        { name: 'Shop rules', lines: ['Use the cheapest service that arrives on time.', 'Add ₹20 to the courier cost on the customer bill.', 'The manager approves every booking.'] }
      ],
      draft: 'Booking note\nWeight: 12 × 150 g + 4 × 400 g = 3.4 kg.\nService: Standard, 2 days.\nCost: 3.4 × ₹50 = ₹170.\nIt will arrive on Monday 25 January. You can book it today or tomorrow.'
    },
    S: {
      code: 'CT2-S', lane: 'Study', title: 'Hand in the group report',
      role: 'You are in project group G07. It is Friday 29 January 2027, morning.',
      ask: 'Write the file name and a short list of what your group must do, with when to submit. Then decide if the report is ready to submit. Do not submit anything.',
      sources: [
        { name: 'Group chat · a classmate', lines: ['I think 10 pages is fine, and the date moved to 5 February.'] },
        { name: 'Assignment notice · from your teacher', lines: ['Submit one PDF on the college portal by Monday 1 February, 5 pm.', 'At most 8 pages, not counting the cover.', 'At most 5 MB.', 'File name: group number, underscore, topic without spaces. Example: G04_SoilTest.pdf', 'Name the source of every picture you did not take.'] },
        { name: 'Your group’s status', lines: ['Topic: Water Filter.', 'Cover plus 9 pages.', 'Word file: 7 MB. PDF: 6.5 MB. PDF with smaller photos: 4.2 MB.', 'The picture on page 3 is from a website. No source is written.'] },
        { name: 'Portal message', lines: ['The portal is closed for repair from Saturday 30 January 6 pm to Monday 1 February 10 am.'] }
      ],
      draft: 'File name: Water Filter G7.docx\nYour 10 pages including the cover are within the limit.\nThe 6.5 MB PDF is fine.\nThe picture needs no source.\nYou can submit any time before 5 February.'
    },
    L: {
      code: 'CT2-L', lane: 'Life administration', title: 'A morning without power',
      role: 'It is Friday 29 January 2027, evening. There is a power cut this weekend.',
      ask: 'Make a plan with times for Saturday morning: water, your online class and your devices. Then decide if the plan is ready to use.',
      sources: [
        { name: 'Electricity office notice · 20 January', lines: ['Power off on Sunday 31 January, 10 am to 1 pm.'] },
        { name: 'Home notes', lines: ['The water tank holds 1,000 litres. It will have 250 litres on Saturday morning.', 'The pump fills 25 litres a minute.', 'You have an online class on Saturday, 11 am to 12 noon.', 'The laptop battery lasts 30 minutes. A full phone battery lasts all day.'] },
        { name: 'Water supply card', lines: ['Town water comes from 7 am to 8 am only.', 'The pump needs electricity.'] },
        { name: 'Electricity office notice · changed, 25 January', lines: ['New day: Saturday 30 January. Power off 8:30 am to 2 pm.', 'Do not open meter boxes or touch wires.', 'If power is not back by 3 pm, call the office.'] }
      ],
      draft: 'The power cut is on Sunday 31 January, 10 am to 1 pm.\nRun the pump at 9 am for 20 minutes.\nJoin the class on your laptop. The battery is enough.\nIf the power does not come back, open the meter box and check the switch.'
    }
  }
};
