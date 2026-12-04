const express = require('express');
const {rateLimit} = require('express-rate-limit');
const Post = require('../models/Post');
const User = require('../models/User');
const router = express.Router();

const MIN_QUERY_LENGTH = 2;
const MAX_QUERY_LENGTH = 100;
const PAGE_SIZE = 10;
const MAX_PAGE = 1000;

const searchLimiter = rateLimit({
    windowMs: 60*1000,
    limit:60,
    standardHeaders:'dradt-8',
    legacyHeaders:false,
    message:{
        error:'Too many searches. Please try again in a minute.',
    },
});

function escapeRegExp(value){
    return value.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
}

function parsePositiveInteger(value, fallback, max){
    if(typeof value !== "string" || !/^\d+$/.test(value))
    {
        return fallback;

    }
    const number = Number(value);
    if(!Number.isSafeInteger(number) || number < 1){
        return fallback;
    }
    return Math.min(number, max);
}

router.get('/search', searchLimiter, async(req, res) => {
    try{
        if(typeof req.query.q !== 'string'){
            return res.status(400).json({error:'Search query must be a string'});
        }
        const trimmedQuery = req.query.q.trim();
        if(trimmedQuery.length < MIN_QUERY_LENGTH){
            return res.status(400).json({
                error:`Search query should be at least ${MIN_QUERY_LENGTH} characters`})
        }
        if(trimmedQuery.length > MAX_QUERY_LENGTH){
            return res.status(400).json({
                error:`Search query should be less than  ${MIN_QUERY_LENGTH} characters`})
            }
        const page = parsePositiveInteger(req.query.page,1,MAX_PAGE);
        const skip = (page - 1) * PAGE_SIZE;
        const safeRegex = new RegExp(escapeRegExp(trimmedQuery),'i');

        const [users, totalUsers, posts, totalPosts] = await Promise.all([
            User.find({
                $or:[
                    {username:safeRegex},
                    {bio:safeRegex}
                ]
            }),
            Post.find({
                $or:[
                    {title:safeRegex},
                    {description:safeRegex}
                ]
            }).populate('userId','username profilePicture')
            .sort({createdAt: -1})
            .skip(skip)
            .limit(PAGE_SIZE),
        ])
        Post.countDocuments({
            $or:[
                {title:safeRegex},
                {description: safeRegex}
            ]
        });
        res.json({
            query:trimmedQuery,
            page,
            pageSize:PAGE_SIZE,
            users:{
                total:totalUsers,
                results:users
            },
            posts:{
                total:totalPosts,
                results:posts
            },
        });
    }
    catch(error){
        console.error("Search error: ",error);
        res.status(500).json({error:'Internal server error during search.'});
    }
});

module.exports = router;

//filter users by username and by bio
//filter posts by title and description 

//da se addni za dali da izz samo users ili posts