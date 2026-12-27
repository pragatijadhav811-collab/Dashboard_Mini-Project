const form = document.getElementById('student-form');
    const nameInput = document.getElementById('name');
    const rollInput = document.getElementById('rollno');
    const mobileInput = document.getElementById('mobile');
    const search = document.getElementById('search');
    const list = document.getElementById('studentlist');
    const message = document.getElementById('message');
    const storageKey = 'edumanage-students-v1';
    let students = [];
    let editingIndex = null;
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
      if (Array.isArray(saved)) students = saved.filter(s => s && ['name','roll','mobile'].every(k => typeof s[k] === 'string'));
    } catch (_) { /* Start with an empty list if storage is unavailable. */ }

    function notify(text, error = false) {
      message.textContent = text;
      message.classList.toggle('error', error);
    }
    function saveRecords() {
      try { localStorage.setItem(storageKey, JSON.stringify(students)); return true; }
      catch (_) { notify('Browser storage is unavailable. Changes last until this page closes.', true); return false; }
    }
    function resetForm() {
      editingIndex = null;
      document.getElementById('form-title').textContent = 'Add New Student';
      document.getElementById('save').textContent = '＋ Add Student';
    }
    function render() {
      document.getElementById('total-students').textContent = students.length;
      list.replaceChildren();
      const query = search.value.trim().toLowerCase();
      let shown = 0;
      students.forEach((student, index) => {
        if (![student.name, student.roll, student.mobile].some(v => v.toLowerCase().includes(query))) return;
        shown++;
        const row = document.createElement('tr');
        row.insertCell().textContent = student.roll;
        const cell = row.insertCell();
        const person = document.createElement('div');
        person.className = 'student';
        const avatar = document.createElement('span');
        avatar.className = 'avatar';
        avatar.textContent = student.name.charAt(0).toUpperCase();
        const label = document.createElement('span');
        label.textContent = student.name;
        person.append(avatar, label);
        cell.append(person);
        row.insertCell().textContent = student.mobile;
        const actions = row.insertCell();
        const edit = document.createElement('button');
        edit.type = 'button'; edit.className = 'action edit'; edit.textContent = 'Edit';
        edit.addEventListener('click', () => editStudent(index));
        const remove = document.createElement('button');
        remove.type = 'button'; remove.className = 'action delete'; remove.textContent = 'Delete';
        remove.addEventListener('click', () => deleteStudent(index));
        actions.append(edit, remove);
        list.append(row);
      });
      if (!shown) {
        const cell = list.insertRow().insertCell();
        cell.colSpan = 4; cell.className = 'empty';
        cell.textContent = query ? 'No matching students.' : 'No students yet. Add your first student above.';
      }
      document.getElementById('count').textContent = `Showing ${shown} of ${students.length} students`;
    }
    function editStudent(index) {
      const student = students[index];
      editingIndex = index;
      nameInput.value = student.name; rollInput.value = student.roll; mobileInput.value = student.mobile;
      document.getElementById('form-title').textContent = 'Edit Student';
      document.getElementById('save').textContent = 'Save Changes';
      notify(''); nameInput.focus();
    }
    function deleteStudent(index) {
      if (!confirm('Delete this student record?')) return;
      students.splice(index, 1);
      form.reset();
      if (saveRecords()) notify('Student deleted.');
      render();
    }
    form.addEventListener('submit', event => {
      event.preventDefault();
      const student = { name: nameInput.value.trim(), roll: rollInput.value.trim(), mobile: mobileInput.value.trim() };
      if (!student.name || !student.roll || !student.mobile) { notify('Please fill in all fields.', true); return; }
      if (students.some((s, i) => i !== editingIndex && s.roll.toLowerCase() === student.roll.toLowerCase())) {
        notify('This roll number is already registered.', true); return;
      }
      const wasEditing = editingIndex !== null;
      if (wasEditing) students[editingIndex] = student;
      else students.push(student);
      form.reset();
      search.value = '';
      if (saveRecords()) notify(wasEditing ? 'Student updated.' : 'Student added.');
      render();
    });
    form.addEventListener('reset', () => { resetForm(); notify(''); });
    search.addEventListener('input', render);
    render();
const navLinks = document.querySelectorAll('nav a');
navLinks.forEach(link => {
  link.addEventListener('click', () => {
    navLinks.forEach(item => item.classList.remove('active'));
    link.classList.add('active');
  });
});
