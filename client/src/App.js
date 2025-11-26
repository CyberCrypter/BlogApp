import logo from './logo.svg';
import './App.css';
import { useState } from 'react';
import {BrowserRouter, Routes, Route, Outlet, Navigate} from 'react-router-dom'
import Login from './components/account/Login';
import DataProvider from './context/DataProvider';
import Home from './components/home/Home';
import Header from './components/header/Header';
import CreatePost from './components/create/CreatePost';


const PrivateRoute = ({isAuthenticated, ...props}) => {
  // allow sessionStorage token as fallback so refreshing doesn't log out
  const auth = isAuthenticated || !!sessionStorage.getItem('accessToken');
  return auth ? (
    <>
      <Header/>
      <Outlet/>
    </>
  ) : <Navigate replace to="/login"/>
}
function App() {
  const [isAuthenticated, setIsAuthenticated ] = useState(false)
  return (
      <DataProvider>
        <BrowserRouter>
        
          <div style={{marginTop: 64}}>
            <Routes>
              <Route path='/login' element={ <Login setIsAuthenticated={setIsAuthenticated}/> } />

              <Route path='/' element={<PrivateRoute isAuthenticated={isAuthenticated}/>} >
                  <Route path='/' element={ <Home/> } />
              </Route>

              <Route path='/create' element={<PrivateRoute isAuthenticated={isAuthenticated}/>} >
                  <Route path='/create' element={ <CreatePost/> } />
              </Route>
            </Routes>
          </div>
        </BrowserRouter>
      </DataProvider>
  );
}

export default App;
