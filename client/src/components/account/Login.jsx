import { useState, useContext } from "react";

import {Box, TextField, Button, styled,Typography } from "@mui/material";
import {API} from '../../service/api';
import {useNavigate} from 'react-router-dom';

import { DataContext } from "../../context/DataProvider";

const Component = styled(Box)`
width: 400px;
margin: auto;
box-shadow: 5px 2px 5px 2px rgb(0 0 0/ 0.6);`;

const Image = styled(`img`)({
    width: 100,
    margin: "auto",
    display: 'flex',
    padding: '50px 0 0'

});

const Wrapper = styled(Box)`
padding: 25px 35px;
display: flex;
flex: 1;
flex-direction: column;
& > div, & > button, & > p {
margin-top: 20px}`;

const LoginButton = styled(Button)`
text-transform: none;
background: #fb641b;
color: #fff;
height: 48px;
border-radius: 2px;` 

const SignupButton = styled(Button)`
text-transform: none;
background: #fff;
color: #2874f0;
height: 48px;
border-radius: 2px;
box-shadow: 0 2px 4px 0 rgb(0 0 0/20%);`

const Error = styled(Typography)`
font-size: 10px;
color: #ff6161;
line-height: 0;
margin-top: 10px;
font-weight: 600;
`

const Text = styled(Typography)`
color: #878787;
font-size: 16px`

const loginInitialValues = {
    email: '',
    password: ''
}

const signupInitialValues = {
    name: '',
    email: '',
    password: ''

}

const Login = ({setIsAuthenticated}) => {
    

    const imageURL = "https://www.sesta.it/wp-content/uploads/2021/03/logo-blog-sesta-trasparente.png";

    const [account, toggleAccount] = useState('login');
    const [signup, setSignup] = useState(signupInitialValues)
    const [login, setLogin] = useState(loginInitialValues)
    const [error, setError] = useState('');
    const {setAccount} = useContext(DataContext)
    const navigate = useNavigate();
    const toggleSignup = ()=> {
        account === 'signup' ? toggleAccount('login') : toggleAccount('signup');
    }

    const onInputChange = (e)=> {
        setSignup({...signup, [e.target.name]: e.target.value});
        
    }

    const signupUser = async () => {
        try {
            const response = await API.userSignup(signup);
            if (response?.isSuccess) {
                setError('');
                setSignup(signupInitialValues);
                toggleAccount('login');
            } else {
                const msg = response?.msg?.message || response?.msg || 'Signup failed. Please try again.';
                setError(typeof msg === 'string' ? msg : JSON.stringify(msg));
            }
        } catch (err) {
            console.error('signupUser error', err);
            setError('Signup failed. Please try again.');
        }
    }

    const onValueChange = (e) => {
        setLogin({ ...login, [e.target.name]: e.target.value })
    }

    const loginUser = async () => {
        let response = await API.userLogin(login);
        if(response.isSuccess){
            setError('');
            sessionStorage.setItem('accessToken',`Bearer ${response.data.accessToken}`);
            sessionStorage.setItem('refreshToken', `Bearer ${response.data.refreshToken}`);
            const accountObj = { email: response.data.email, name: response.data.name };
            setAccount(accountObj);
            // persist account for refresh
            sessionStorage.setItem('account', JSON.stringify(accountObj));
            setIsAuthenticated(true);
            // replace history entry and navigate to home
            navigate('/', { replace: true });
        } else {
            setError('Something went wrong! Please try again later')
        }
    }


    return (
        
        <Component>
            <Box>
                <Image src={imageURL} alt="login" />
                {account === 'login' ? 
                        <Wrapper>
                            <TextField variant="standard" value={login.email} onChange={(e)=> onValueChange(e)} name="email" label="Enter Email" type="email" />
                            <TextField variant="standard" value={login.password} onChange={(e)=> onValueChange(e)} name="password" label="Enter password" type="password" />
                            {error && <Error>{error}</Error>}
                            <LoginButton variant="contained" onClick={() => loginUser()}>Login</LoginButton>
                            <Text style={{textAlign: 'center'}}>OR</Text>
                            <SignupButton onClick={()=> toggleSignup()}>Create an account</SignupButton>
                        </Wrapper>
                    
                    :
                <Wrapper>
                    <TextField variant="standard" value={signup.name} onChange={(e)=> onInputChange(e)} name="name" label="Enter Name" />
                    <TextField variant="standard" value={signup.email} onChange={(e)=> onInputChange(e)} name="email" label="Enter Email" type="email" />
                    <TextField variant="standard" value={signup.password} onChange={(e)=> onInputChange(e)} name="password" label="Enter Password" type="password" />
                    {error && <Error>{error}</Error>}
                    <SignupButton onClick={() => signupUser()}>Signup</SignupButton>
                    <Text style={{textAlign: 'center'}}>OR</Text>
                    <LoginButton variant="contained" onClick={()=> toggleSignup()}>Already have an account</LoginButton>
                </Wrapper>
                }
            </Box>
        </Component>
    )
}

export default Login;