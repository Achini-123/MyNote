import React, { createContext, useState } from 'react';

export const NotesContext = createContext();

export function NotesProvider({ children }) {
  const [notes, setNotes] = useState([]);

  const addNote = (text) => {
    setNotes((prevNotes) => [...prevNotes, { id: Date.now().toString(), text }]);
  };

  return (
    <NotesContext.Provider value={{ notes, addNote }}>
      {children}
    </NotesContext.Provider>
  );
}
