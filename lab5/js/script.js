class RecipeNote {
    constructor(name, text, agree) {
        this.name = name;
        this.text = text;
        this.agree = agree;
    }

    printToConsole() {
        console.log('Получена новая заметка!');
        console.log('от ' + this.name + ':');
        console.log('"' + this.text + '"');
    }
}

const nameInput = document.getElementById('note-name');
const textInput = document.getElementById('note-text');
const nameHint = document.getElementById('note-name-hint');
const textHint = document.getElementById('note-text-hint');

if (nameInput && textInput && nameHint && textHint) {
    nameInput.addEventListener('input', function () {
        if (nameInput.value.length < 2) {
            nameHint.textContent = 'Имя должно быть не короче 2 символов';
        } else {
            nameHint.textContent = 'Хорошее имя!';
        }
    });

    textInput.addEventListener('input', function () {
        if (textInput.value.length < 5) {
            textHint.textContent = 'Заметка должна быть не короче 5 символов';
        } else {
            textHint.textContent = 'Отлично, можно отправлять';
        }
    });
}

const form = document.getElementById('note-form');

if (form) {
    form.addEventListener('submit', function (event) {
        event.preventDefault();

        const name = nameInput.value;
        const text = textInput.value;
        const agree = document.getElementById('note-agree').checked;

        const note = new RecipeNote(name, text, agree);
        note.printToConsole();

        if (name.length < 2 || text.length < 5) {
            alert('Проверьте имя и текст заметки');
            return;
        }

        const newNote = document.createElement('p');
        newNote.className = 'notes__item notes__item--server';
        newNote.textContent = note.name + ': ' + note.text;
        notesBlock.appendChild(newNote);

        form.reset();

        fetch('http://127.0.0.1:8000/notes', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: note.name, text: note.text })
        })
        .then(function (response) {
            console.log('POST-запрос улетел! Статус ответа сервера:', response.status);
        })
        .catch(function (error) {
            console.log('Не удалось отправить заметку:', error.message);
        });
    });
}

const notesBlock = document.getElementById('notes');
const notesError = document.getElementById('notes-error');

async function loadNotes() {
    try {
        const response = await fetch('http://127.0.0.1:8000/notes');

        if (!response.ok) {
            throw new Error('Сервер ответил ошибкой ' + response.status);
        }

        const data = await response.json();

        const old = notesBlock.querySelectorAll('.notes__item--server');
        old.forEach(function (el) { el.remove(); });

        if (notesError) notesError.textContent = '';

        data.forEach(function (item) {
            const p = document.createElement('p');
            p.className = 'notes__item notes__item--server';
            p.textContent = item.name + ': ' + item.text;
            notesBlock.appendChild(p);
        });
    } catch (error) {
        if (notesError) {
            notesError.textContent = 'Не удалось загрузить заметки: ' + error.message;
        }
    }
}

if (notesBlock) {
    loadNotes();
    setInterval(loadNotes, 5 * 60 * 1000);
}