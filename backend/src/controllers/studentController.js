import Student from '../models/Student.js';

// @desc    Get all students
// @route   GET /api/students
// @access  Private
export const getStudents = async (req, res) => {
  try {
    const students = await Student.find({}).populate('currentRoom', 'number');
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get student by ID
// @route   GET /api/students/:id
// @access  Private
export const getStudentById = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id).populate('currentRoom', 'number');
    if (student) {
      res.json(student);
    } else {
      res.status(404).json({ message: 'Student not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get student by user ID
// @route   GET /api/students/user/:userId
// @access  Private
export const getStudentByUserId = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.params.userId }).populate('currentRoom', 'number');
    if (student) {
      res.json(student);
    } else {
      res.status(404).json({ message: 'No student record found for this user' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new student
// @route   POST /api/students
// @access  Private
export const createStudent = async (req, res) => {
  try {
    const { name, email, studentId, course, year, contactNumber } = req.body;
    
    const studentExists = await Student.findOne({ 
      $or: [{ email }, { studentId }]
    });

    if (studentExists) {
      res.status(400).json({ message: 'Student already exists with this email or ID' });
      return;
    }

    const student = await Student.create({
      name,
      email,
      studentId,
      course,
      year,
      contactNumber,
    });

    res.status(201).json(student);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update student
// @route   PUT /api/students/:id
// @access  Private
export const updateStudent = async (req, res) => {
  try {
    const { name, email, course, year, contactNumber, status } = req.body;
    const student = await Student.findById(req.params.id);

    if (student) {
      student.name = name || student.name;
      student.email = email || student.email;
      student.course = course || student.course;
      student.year = year || student.year;
      student.contactNumber = contactNumber || student.contactNumber;
      student.status = status || student.status;

      const updatedStudent = await student.save();
      res.json(updatedStudent);
    } else {
      res.status(404).json({ message: 'Student not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete student
// @route   DELETE /api/students/:id
// @access  Private
export const deleteStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);

    if (student) {
      if (student.currentRoom) {
        res.status(400).json({ message: 'Cannot delete student with active room assignment' });
        return;
      }
      await student.deleteOne();
      res.json({ message: 'Student removed' });
    } else {
      res.status(404).json({ message: 'Student not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};