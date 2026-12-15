
import { BrowserRouter, Routes, Route } from 'react-router-dom';

import Navbar from './components/Navbar';
import MemberList from './pages/MemberList';
import Register from './pages/Register';
import AddMember from './pages/AddMember';
import Login from './pages/Login';

import './App.css';

function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
        <Route path="/" element={<MemberList />} />
        <Route path="/register" element={<Register />} />
        <Route path="/members/new" element={<AddMember />} />
        <Route path="/members/:id/edit" element={<AddMember />} />
        <Route path="/login" element={<Login />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
