# ExamFlow — University Examination Scheduling System

A browser-based examination scheduling tool that lets the user create and manage **multiple independent datasets** and generate a timetable using Simulated Annealing.

## Run the website
1. Extract the ZIP file.
2. Open the `university_exam_scheduler` folder.
3. Double-click `index.html` in a modern browser.
4. Create a dataset, add examinations, faculty, rooms and time slots, then run the optimizer.

No server, database, or installation is required for the demo.

## Add your own datasets
- Click **New dataset** and give it a name (for example, `CSE Semester 5` or `BBA Semester 2`).
- Add exams with an ID, name, department and comma-separated student IDs.
- Add faculty/invigilators.
- Add rooms and their capacities.
- Add the available examination time slots.
- Switch between datasets using the dataset dropdown.
- Export a dataset as JSON for backup or import a JSON file to add another dataset.

Datasets are stored in the browser's local storage on that device/browser. They are not automatically shared across different devices or browsers. Use **Export JSON** to back up or transfer a dataset.

## Optimization model
Each examination receives one time slot, one invigilator and one room. The weighted objective is:

`Cost = w1 × C_student + w2 × C_faculty + w3 × C_room`

- `C_student`: number of shared-student clashes for exam pairs scheduled in the same time slot.
- `C_faculty`: number of same-time exam pairs assigned to the same invigilator.
- `C_room`: same-time room double-bookings plus the number of students exceeding a room's capacity.

Simulated Annealing starts with a random assignment, repeatedly changes one exam's slot/faculty/room, accepts improvements and sometimes accepts worse moves according to `e^(-Δ/T)`, gradually cools the temperature, and keeps the best assignment found.

## Modeling limitations
This is an educational prototype. Each exam is assigned exactly one room and one invigilator. Exam duration is represented by a single time slot. Student clashes, faculty clashes and room-capacity violations are penalized in the objective; they are not hard constraints guaranteed to be zero. The algorithm may return a non-zero cost if the supplied resources are insufficient or the search does not find a zero-cost arrangement.
