const apiBase = 'https://localhost:7267/api/students';

function showOutput(data) {
    document.getElementById('output').textContent = typeof data === 'string' ? data : JSON.stringify(data, null, 2);
}

function getStudents() {
    fetch(apiBase)
        .then(res => res.ok ? res.json() : res.text().then(text => Promise.reject(text)))
        .then(showOutput)
        .catch(err => showOutput('Error: ' + err));
}

document.getElementById('getStudentByIdForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const id = document.getElementById('getStudentId').value;
    fetch(`${apiBase}/${id}`)
        .then(res => res.ok ? res.json() : res.text().then(text => Promise.reject(text)))
        .then(showOutput)
        .catch(err => showOutput('Error: ' + err));
});

document.getElementById('addStudentForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const student = {
        firstName: document.getElementById('addFirstName').value,
        lastName: document.getElementById('addLastName').value,
        email: document.getElementById('addEmail').value,
        dateOfBirth: document.getElementById('addDob').value
    };
    fetch(apiBase, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(student)
    })
    .then(res => res.ok ? res.json() : res.text().then(text => Promise.reject(text)))
    .then(showOutput)
    .catch(err => showOutput('Error: ' + err));
});

document.getElementById('updateStudentForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const id = document.getElementById('updateStudentId').value;
    const student = {
        firstName: document.getElementById('updateFirstName').value,
        lastName: document.getElementById('updateLastName').value
    };
    fetch(`${apiBase}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(student)
    })
    .then(res => res.status === 204 ? showOutput('Student updated successfully.') : res.text().then(text => Promise.reject(text)))
    .catch(err => showOutput('Error: ' + err));
});

document.getElementById('deleteStudentForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const id = document.getElementById('deleteStudentId').value;
    fetch(`${apiBase}/${id}`, {
        method: 'DELETE'
    })
    .then(res => res.status === 204 ? showOutput('Student deleted successfully.') : res.text().then(text => Promise.reject(text)))
    .catch(err => showOutput('Error: ' + err));
});
