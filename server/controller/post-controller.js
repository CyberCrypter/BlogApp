import Post from "../model/post.js"


export const createPost = async(request, response)=> {
    try {
        const post = new Post(request.body);
        const saved = await post.save();
        console.log('createPost: saved post id=', saved._id);
        return response.status(201).json({ message: 'Post saved successfully', post: saved });
    } catch (error) {
        console.error('createPost error:', error);
        const msg = error?.message || 'Error saving post';
        return response.status(500).json({ message: msg, error });
    }
}