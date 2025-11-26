import { useState, useEffect, useContext } from 'react';
import { Box, styled, FormControl, InputBase, Button, TextareaAutosize } from '@mui/material';
import { AddCircle as Add } from '@mui/icons-material';
import { useLocation, useNavigate } from 'react-router-dom';
import { DataContext } from '../../context/DataProvider';
import { API } from '../../service/api';

const Container = styled(Box)`
    margin: 50px 100px;
`

const Image = styled('img')({
    width: '100%',
    height: '50vh',
    objectFit: 'cover'
});

const SytledFormControl = styled(FormControl)`
    margin-top: 10px;
    display: flex;
    flex-direction: row
`

const InputTextField = styled(InputBase)`
    flex: 1;
    margin: 0 30px;
    font-size: 25px;
`;

const TextArea = styled(TextareaAutosize)`
    width: 100%;
    margin-top: 50px;
    font-size: 18px;
    border: none;
    &:focus-visible {
        outline: none;
    }
`;

const initialPost = {
    title: '',
    description: '',
    picture: '',
    username: '',
    categories: '',
    createdDate: new Date()
}

const CreatePost = () => {
    const [post, setPost] = useState(initialPost);
    const [file, setFile] = useState(null);

    const { account } = useContext(DataContext);
    const location = useLocation();
    const navigate = useNavigate();

    const url = post.picture ? post.picture : 'https://images.unsplash.com/photo-1543128639-4cb7e6eeef1b?...'

    // keep categories and username in post state
    useEffect(() => {
        setPost(prev => ({
            ...prev,
            categories: new URLSearchParams(location.search).get('category') || 'All',
            username: account?.name || account?.email || ''
        }));
    }, [account, location.search]);

    // upload file when selected
    useEffect(() => {
        const upload = async () => {
            if (!file) return;
            try {
                const data = new FormData();
                data.append('name', file.name);
                data.append('file', file);

                const response = await API.uploadFile(data);
                if (response?.isSuccess) {
                    // server returns { imageUrl }
                    const imageUrl = response.data?.imageUrl || response.data;
                    setPost(prev => ({ ...prev, picture: imageUrl }));
                } else {
                    console.error('Upload failed', response);
                }
            } catch (err) {
                console.error('upload error', err);
            }
        };
        upload();
    }, [file]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setPost(prev => ({ ...prev, [name]: value }));
    }

    const savePost = async () => {
        try {
            const response = await API.createPost(post);
            if (response?.isSuccess) {
                // server returns created post in response.data
                console.log('createPost response', response.data);
                navigate('/');
            } else {
                console.error('createPost failed', response);
                alert(response?.msg || 'Failed to save post');
            }
        } catch (err) {
            console.error('savePost error', err);
            alert('Error saving post');
        }
    }

    return (
        <Container>
            <Image src={url} alt='Banner' />

            <SytledFormControl>
                <label htmlFor="fileInput">
                    <Add fontSize='large' color='action' />
                </label>
                <input type="file" id='fileInput' style={{ display: 'none' }} onChange={(e) => setFile(e.target.files[0])} />

                <InputTextField placeholder='Title' onChange={handleChange} name='title' value={post.title} />
                <Button variant="contained" onClick={savePost}>Publish</Button>
            </SytledFormControl>

            <TextArea
                minRows={5}
                placeholder='Tell your story...'
                onChange={handleChange}
                name='description'
                value={post.description}
            />
        </Container>
    )
}

export default CreatePost;