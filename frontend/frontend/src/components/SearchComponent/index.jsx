import {useState, useEffect} from 'react';
import SearchBar from '../ui/SearchBar';
import {List,ListItem, ListItemText,Typography, Avatar,Tabs,Tab, ListItemButton} from '@mui/material';
import { searchContent } from '../../api/services/search/search';
import {useNavigate} from 'react-router-dom';
import SearchBar from '../ui/SearchBar';

export const SeachComponent = () => {
    const [query, setQuery]= useState('');
    const[posts,setPosts] =useState([]);
    const [users, setUsers] = useState([]);
    const[tab, setTab] = useState(0);
    const navigate = useNavigate();

    useEffect(() => {
        const trimmed = query.trim();
        if(trimmed.length < 2){
            setPosts([]);
            setUsers([]);
            return;
        }
        const delayDebounceFn = setTimeout(async () => {  
            try{
                const data = await searchContent(trimmed);
                setPosts(data.posts?.results || []);
                setUsers(data.users?.results || []);
            }
            catch(err){
                console.error('Search failed',err);}
            },400)
        },[query]);
  return (
    <Box sx={{maxWidth: 600,mx:'auto',p:2}}>
        <SearchBar
        onChange={(e) => setQuery(e.target.value)}
        sx={{mb:2}}
        />
        <Tabs value={tab} onChange={(e, newValue) => setTab(newValue)} sx={{mb:2}}>
            <Tab label={`Users (${users.length})`}/>
            <Tab label={`Posts (${posts.length})`}/>
        </Tabs>
        {/*Users Tab*/}
        {tab === 0 && (
            <List>
                {users.length === 0 && query.trim().length >= 2 && (
                    <Typography color="text.secondary">No users found.</Typography>
                )}
                {users.map((user) =>(
                    <ListItemButton
                        key={post._id} onClick={() => navigate(`/posts/${post._id}`)}>

                            <ListItemText primary={post.title}
                                secondary={`by ${post.userId?.username || 'Uknown'} - ${post.description ||''}`}/>
                        </ListItemButton>
                ))}
            </List>
        )}
    </Box>
  )

}
