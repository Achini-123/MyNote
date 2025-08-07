
// App.js
import 'expo-router/entry';
import React from 'react';
import { NotesProvider } from './app/NotesContext';

export default function App() {
  return (
    <NotesProvider>
      <ExpoRoot />  {/* expo-router root */}
    </NotesProvider>
  );
}
