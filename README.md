# ExamFlow — University Examination Scheduling System

A browser-based demonstration of a university examination timetable generator using **Simulated Annealing**.

## Run the website
1. Extract `University_Exam_Scheduler.zip`.
2. Open the `university_exam_scheduler` folder.
3. Double-click `index.html` (or open it in Chrome/Firefox).
4. Click **Run simulated annealing** to generate an optimized timetable.

No installation, server, database, or internet connection is required for the core functionality. Google Fonts are optional; the site falls back to system fonts.

## Assignment problem
The system assigns each examination:
- a time slot,
- an invigilating faculty member,
- an examination room.

It evaluates the assignment using:

`Cost = w1 × C_student + w2 × C_faculty + w3 × C_room`

Where:
- `C_student`: number of shared-student clashes between exams scheduled in the same time slot.
- `C_faculty`: number of pairs of exams in the same time slot assigned to the same faculty member.
- `C_room`: room double-bookings plus the number of students exceeding a room's capacity.

A lower cost is better. A cost of zero means all three modeled constraints are satisfied.

## Simulated Annealing used
1. Create a random timetable (initial solution).
2. Calculate its weighted cost.
3. Create a neighbour by randomly changing one exam's time slot, faculty member, or room.
4. If the new solution is better, accept it.
5. If it is worse, accept it with probability `e^(-Δ/T)` so the search can escape local minima.
6. Reduce temperature using the cooling rate.
7. Keep the best solution found and display its timetable and cost.

## Editing the dataset
The two JSON editors let you modify:
- `Examinations JSON`: each item requires `id`, `name`, and `students` (array of student IDs). `department` is optional.
- `Resources JSON`: requires `faculty`, `rooms` (each room has `name` and numeric `capacity`), and `slots`.

Example exam:
```json
{"id":"CS401","name":"Algorithms","department":"CSE","students":["S01","S02"]}
```

## Important modeling note
This is a teaching/demo implementation. Each exam is assigned one invigilator and one room. Room capacity is checked against the number of students registered for that exam. If your college specifies multiple invigilators, multiple rooms per exam, exam durations spanning multiple slots, or a different definition of `C_room`, the model should be extended accordingly. The displayed date labels are illustrative sample dates.
