import { useState } from 'react'
import './App.css'

function App() {
  const [books, setBooks] = useState ([]);
  const [search, setSearch] = useState('');
  const [readingList, setReadingList] = useState([]);
  const [editingBook, setEditingBook] = useState(null);
  const [editForm, setEditForm] = useState({ title: '', author_name: '', first_publish_year: '', notes: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const getBooks = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      const data = await fetch(`https://openlibrary.org/search.json?q=${search}&limit=10`).then((res) => res.json());
      setBooks(data.docs);
    } catch (error) {
      setError(error);
    } finally {
      setLoading(false);
    }
  }

  const handleAddBook = (book) => {
    setReadingList([...readingList, {...book, status: 'Pending', notes: ''}]);
  }

  const handleDelete = (item) => {
    const booksFiltered = readingList.filter((book) => book !== item);
    setReadingList(booksFiltered);
  }

  const handleChangeStatus = (item, status) => {
    const listStatusChanged = readingList.map((book) => book.key === item.key ? {...item, status } : book);
    setReadingList(listStatusChanged);
  }

  const handleEditBook = (book) => {
    setEditingBook(book.key);
    setEditForm({
      title: book.title || '',
      author_name: book.author_name || '',
      first_publish_year: book.first_publish_year || '',
      notes: book.notes || ''
    });
  }

  const handleSaveEdit = (bookKey) => {
    const updatedList = readingList.map((book) => 
      book.key === bookKey 
        ? { ...book, ...editForm }
        : book
    );
    setReadingList(updatedList);
    setEditingBook(null);
    setEditForm({ title: '', author_name: '', first_publish_year: '', notes: '' });
  }

  const handleCancelEdit = () => {
    setEditingBook(null);
    setEditForm({ title: '', author_name: '', first_publish_year: '', notes: '' });
  }

  const handleEditFormChange = (field, value) => {
    setEditForm(prev => ({
      ...prev,
      [field]: value
    }));
  }

  const handleNotesChange = (bookKey, notes) => {
    const updatedList = readingList.map((book) => 
      book.key === bookKey 
        ? { ...book, notes }
        : book
    );
    setReadingList(updatedList);
  }

  if(error) return <p>Error: {error}</p>
  if(loading) return <p>Loading... </p>

  return (
    <>
      <form onSubmit={(e) => getBooks(e)}>
        <input type='text' 
        placeholder='Buscar libro por nombre' 
        value={search} 
        onChange={(e) => setSearch(e.target.value)}
        />
        <button type='submit'>Search</button>      
      </form>

      {books.length > 0 && books.map((book) => 
        <div key={book.key}>
          <p>{book.title}</p>
          <p>{book.author_name}</p>
          <p>{book.first_publish_year}</p>
          <button onClick={() => handleAddBook(book)}>Add to reading list</button>
        </div>
      )}

      <h1>Reading list:</h1>
      {readingList.map((item) => 
        <div key={item.key}>
          {editingBook === item.key ? (
            <div>
              <input 
                type="text" 
                value={editForm.title} 
                onChange={(e) => handleEditFormChange('title', e.target.value)}
                placeholder="Title"
              />
              <input 
                type="text" 
                value={editForm.author_name} 
                onChange={(e) => handleEditFormChange('author_name', e.target.value)}
                placeholder="Author"
              />
              <input 
                type="number" 
                value={editForm.first_publish_year} 
                onChange={(e) => handleEditFormChange('first_publish_year', e.target.value)}
                placeholder="Publish year"
              />
              <select value={item.status} onChange={(e) => handleChangeStatus(item, e.target.value)}>
                <option value="Pending">Pending</option>
                <option value="Reading">Reading</option>
                <option value="Finished">Finished</option>
              </select>
              <button onClick={() => handleSaveEdit(item.key)}>Save</button>
              <button onClick={handleCancelEdit}>Cancel</button>
            </div>
          ) : (
            <div>
              <p>{item.title}</p>
              <p>{item.author_name}</p>
              <p>{item.first_publish_year}</p>
              <textarea 
                value={item.notes || ''} 
                onChange={(e) => handleNotesChange(item.key, e.target.value)}
                placeholder="Add your notes"
                rows="3"
              />
              <select value={item.status} onChange={(e) => handleChangeStatus(item, e.target.value)}>
                <option value="Pending">Pending</option>
                <option value="Reading">Reading</option>
                <option value="Finished">Finished</option>
              </select>
              <button onClick={() => handleEditBook(item)}>Edit</button>
              <button onClick={() => handleDelete(item)}>Delete</button>
            </div>
          )}
        </div>
      )}
    </>
  )
}

export default App;
