
let students = JSON.parse(localStorage.getItem('students')) || [];
let filteredStudents = [];
let currentEditStudentId = null;

const studentForm = document.getElementById('studentForm');
const studentsTableBody = document.getElementById('studentsTableBody');
const noStudentsDiv = document.getElementById('noStudents');
const searchInput = document.getElementById('searchInput');
const gpaFilter = document.getElementById('gpaFilter');
const editModal = document.getElementById('editModal');
const editForm = document.getElementById('editForm');

document.addEventListener('DOMContentLoaded', function() {
    displayStudents();
    updateStats();
    
    studentForm.addEventListener('submit', addStudent);
    searchInput.addEventListener('input', filterStudents);
    gpaFilter.addEventListener('change', filterStudents);
    editForm.addEventListener('submit', updateStudent);
    
    window.addEventListener('click', function(event) {
        if (event.target === editModal) {
            closeEditModal();
        }
    });
});

function addStudent(e) {
    e.preventDefault();
    
    const studentId = document.getElementById('studentId').value;
    const firstName = document.getElementById('firstName').value;
    const lastName = document.getElementById('lastName').value;
    const email = document.getElementById('email').value;
    const dbmsMarks = parseFloat(document.getElementById('dbmsMarks').value);
    const itMarks = parseFloat(document.getElementById('itMarks').value);
    const oopMarks = parseFloat(document.getElementById('oopMarks').value);
    const pfMarks = parseFloat(document.getElementById('pfMarks').value);

    if (students.some(student => student.studentId === studentId)) {
        alert('Student ID already exists!');
        return;
    }

    if (dbmsMarks < 0 || dbmsMarks > 100 || itMarks < 0 || itMarks > 100 || 
        oopMarks < 0 || oopMarks > 100 || pfMarks < 0 || pfMarks > 100) {
        alert('Marks must be between 0 and 100!');
        return;
    }

    const dbmsGPA = marksToGPA(dbmsMarks);
    const itGPA = marksToGPA(itMarks);
    const oopGPA = marksToGPA(oopMarks);
    const pfGPA = marksToGPA(pfMarks);
    
    const gpa = ((dbmsGPA + itGPA + oopGPA + pfGPA) / 4).toFixed(2);

    const student = {
        studentId,
        firstName,
        lastName,
        email,
        marks: {
            dbms: dbmsMarks,
            it: itMarks,
            oop: oopMarks,
            pf: pfMarks
        },
        gpa: parseFloat(gpa)
    };

    students.push(student);
    
    localStorage.setItem('students', JSON.stringify(students));
    
    studentForm.reset();
    
    displayStudents();
    updateStats();
    
    alert('Student added successfully!');
}

function marksToGPA(marks) {
    if (marks >= 90) return 4.0;
    if (marks >= 85) return 3.7;
    if (marks >= 80) return 3.3;
    if (marks >= 75) return 3.0;
    if (marks >= 70) return 2.7;
    if (marks >= 65) return 2.3;
    if (marks >= 60) return 2.0;
    if (marks >= 55) return 1.7;
    if (marks >= 50) return 1.3;
    if (marks >= 45) return 1.0;
    return 0.0;
}

function getGradeLetter(marks) {
    if (marks >= 90) return 'A';
    if (marks >= 85) return 'A-';
    if (marks >= 80) return 'B+';
    if (marks >= 75) return 'B';
    if (marks >= 70) return 'B-';
    if (marks >= 65) return 'C+';
    if (marks >= 60) return 'C';
    if (marks >= 55) return 'C-';
    if (marks >= 50) return 'D+';
    if (marks >= 45) return 'D';
    return 'F';
}

function displayStudents() {
    const studentsToShow = filteredStudents.length > 0 ? filteredStudents : students;
    
    if (studentsToShow.length === 0) {
        studentsTableBody.innerHTML = '';
        noStudentsDiv.style.display = 'block';
        return;
    }

    noStudentsDiv.style.display = 'none';
    
    studentsTableBody.innerHTML = studentsToShow.map(student => `
        <tr>
            <td>${student.studentId}</td>
            <td>${student.firstName} ${student.lastName}</td>
            <td>${student.email}</td>
            <td>${student.marks.dbms} (${getGradeLetter(student.marks.dbms)})</td>
            <td>${student.marks.it} (${getGradeLetter(student.marks.it)})</td>
            <td>${student.marks.oop} (${getGradeLetter(student.marks.oop)})</td>
            <td>${student.marks.pf} (${getGradeLetter(student.marks.pf)})</td>
            <td class="gpa-cell ${getGPAClass(student.gpa)}">${student.gpa}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-small btn-secondary" onclick="editStudent('${student.studentId}')">Edit</button>
                    <button class="btn btn-small btn-danger" onclick="deleteStudent('${student.studentId}')">Delete</button>
                </div>
            </td>
        </tr>
    `).join('');
}

function getGPAClass(gpa) {
    if (gpa >= 3.5) return 'gpa-excellent';
    if (gpa >= 3.0) return 'gpa-good';
    if (gpa >= 2.0) return 'gpa-average';
    return 'gpa-poor';
}

function filterStudents() {
    const searchTerm = searchInput.value.toLowerCase();
    const gpaThreshold = parseFloat(gpaFilter.value) || 0;

    filteredStudents = students.filter(student => {
        const matchesSearch = 
            student.firstName.toLowerCase().includes(searchTerm) ||
            student.lastName.toLowerCase().includes(searchTerm) ||
            student.studentId.toLowerCase().includes(searchTerm) ||
            student.email.toLowerCase().includes(searchTerm);
        
        const matchesGPA = student.gpa >= gpaThreshold;
        
        return matchesSearch && matchesGPA;
    });

    displayStudents();
}

function clearFilters() {
    searchInput.value = '';
    gpaFilter.value = '';
    filteredStudents = [];
    displayStudents();
}

function deleteStudent(studentId) {
    if (confirm('Are you sure you want to delete this student?')) {
        students = students.filter(student => student.studentId !== studentId);
        localStorage.setItem('students', JSON.stringify(students));
        displayStudents();
        updateStats();
    }
}

function editStudent(studentId) {
    const student = students.find(s => s.studentId === studentId);
    if (!student) {
        alert('Student not found!');
        return;
    }

    currentEditStudentId = studentId;
    
    document.getElementById('editStudentId').value = student.studentId;
    document.getElementById('editFirstName').value = student.firstName;
    document.getElementById('editLastName').value = student.lastName;
    document.getElementById('editEmail').value = student.email;
    document.getElementById('editDbmsMarks').value = student.marks.dbms;
    document.getElementById('editItMarks').value = student.marks.it;
    document.getElementById('editOopMarks').value = student.marks.oop;
    document.getElementById('editPfMarks').value = student.marks.pf;
    
   
    editModal.style.display = 'block';
    document.body.style.overflow = 'hidden'; 
}

function closeEditModal() {
    editModal.style.display = 'none';
    document.body.style.overflow = 'auto'; 
    currentEditStudentId = null;
    editForm.reset();
}

function updateStudent(e) {
    e.preventDefault();
    
    if (!currentEditStudentId) {
        alert('No student selected for editing!');
        return;
    }
    
    const firstName = document.getElementById('editFirstName').value;
    const lastName = document.getElementById('editLastName').value;
    const email = document.getElementById('editEmail').value;
    const dbmsMarks = parseFloat(document.getElementById('editDbmsMarks').value);
    const itMarks = parseFloat(document.getElementById('editItMarks').value);
    const oopMarks = parseFloat(document.getElementById('editOopMarks').value);
    const pfMarks = parseFloat(document.getElementById('editPfMarks').value);

    if (dbmsMarks < 0 || dbmsMarks > 100 || itMarks < 0 || itMarks > 100 || 
        oopMarks < 0 || oopMarks > 100 || pfMarks < 0 || pfMarks > 100) {
        alert('Marks must be between 0 and 100!');
        return;
    }

    const dbmsGPA = marksToGPA(dbmsMarks);
    const itGPA = marksToGPA(itMarks);
    const oopGPA = marksToGPA(oopMarks);
    const pfGPA = marksToGPA(pfMarks);
    
    const gpa = ((dbmsGPA + itGPA + oopGPA + pfGPA) / 4).toFixed(2);

    const studentIndex = students.findIndex(s => s.studentId === currentEditStudentId);
    if (studentIndex === -1) {
        alert('Student not found!');
        return;
    }

    students[studentIndex] = {
        ...students[studentIndex],
        firstName,
        lastName,
        email,
        marks: {
            dbms: dbmsMarks,
            it: itMarks,
            oop: oopMarks,
            pf: pfMarks
        },
        gpa: parseFloat(gpa)
    };

    localStorage.setItem('students', JSON.stringify(students));
    
    closeEditModal();
    
    displayStudents();
    updateStats();
    
    alert('Student updated successfully!');
}

function updateStats() {
    const totalStudents = students.length;
    const averageGPA = totalStudents > 0 
        ? (students.reduce((sum, student) => sum + student.gpa, 0) / totalStudents).toFixed(2)
        : '0.00';
    
    const topStudent = totalStudents > 0 
        ? students.reduce((top, current) => current.gpa > top.gpa ? current : top).firstName + ' ' + 
          students.reduce((top, current) => current.gpa > top.gpa ? current : top).lastName
        : '-';

    document.getElementById('totalStudents').textContent = totalStudents;
    document.getElementById('averageGPA').textContent = averageGPA;
    document.getElementById('topStudent').textContent = topStudent;
} 