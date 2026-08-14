const randomWords = require("random-words");
const ytSearch = require("yt-search");
const Sentiment = require("sentiment");
const ytcm = require("@freetube/yt-comment-scraper");
const ytci = require("yt-channel-info");
const getChannelId = require("@gonetone/get-youtube-id-by-url");
const { google } = require("googleapis");
const sentiment = new Sentiment();
const apiKey = "AIzaSyAIsjlPq1UzbE3I1JXfljr_EJT9x179GxQ";


async function convertViews(views) {
    if (views === NaN || views === "NaN" || views === 0) {
        return "No views";
    } else if (views >= 1000000000) {
        return Math.round(views / 1000000000) + "B views";
    } else if (views >= 1000000) {
        return Math.round(views / 1000000) + "M views";
    } else if (views >= 1000) {
        return Math.round(views / 1000) + "K views";
    } else {
        return views + " views";
    }
}

async function randomQuery( categories ) {

    const videoName = randomWords.generate({ min: 1, max: 3, join: " ", categories: categories });

    const videoInfo = await findRandomVideo(videoName, categories);

    if (videoInfo === null) return randomQuery( categories );

    return videoInfo;

}

async function findRandomVideo(videoName, categories) {
    try {
        console.log(videoName)
        console.log(1)

        const foundVideos = await ytSearch.search(videoName);

        console.log(2)

        const videosLength = foundVideos.videos.length;

        if (videosLength === 0) return randomQuery( categories );

        const randomIndex = Math.floor(Math.random() * videosLength);
        const randomVideo = foundVideos.videos[randomIndex];

        const channelId = await getChannelId.channelId(randomVideo.author.url);
        const channelInfo = await ytci.getChannelInfo({ channelId: channelId });
        const views = await convertViews(randomVideo.views);
        console.log(views)
        console.log(randomVideo.views)
        // console.log
        const videoInfo = { videoId: randomVideo.videoId, url: randomVideo.url, title: randomVideo.title, thumbnail: randomVideo.thumbnail, author: randomVideo.author, authorThumbnail: channelInfo.authorThumbnails[channelInfo.authorThumbnails.length - 1].url, views: views, time: randomVideo.ago === undefined ? "" : randomVideo.ago };

        return videoInfo;
    } catch (e) {
        console.log(e)
        return randomQuery( categories );
    }
}


async function getComment( categories ) {

    try {
        const videoInfo = await randomQuery( categories );

        console.log(videoInfo.url)

        const payload = { videoId: videoInfo.videoId, sortByNewest: true }
        
        const data = await ytcm.getComments(payload);
        console.log(1)

        const comments = data.comments;

        // console.log(comments)
        
        let filteredComments = await comments.filter(c => sentiment.analyze(c.text).score < 0).sort((a, b) => sentiment.analyze(a.text).score - sentiment.analyze(b.text).score);

        if (filteredComments.length === 0) return getComment( categories );

        const comment = filteredComments[0];

        // console.log(comment.authorThumb)


        const commentInfo = { text: comment.text, author: comment.author, authorPicture: comment.authorThumb[comment.authorThumb.length - 1].url, authorId: comment.authorId, likes: comment.likes, videoId: videoInfo.videoId, time: comment.time };
        // console.log(commentInfo)

        console.log("made it")

        return { comment: commentInfo, video: videoInfo };

        // return await google.youtube("v3").commentThreads.list({
        //     key: apiKey,
        //     part: "snippet",
        //     videoId: videoInfo.videoId,
        //     textFormat: "plainText",
        //     maxResults: 100
        // }).then(async (res) => {
        //     const comments = res.data.items;

        //     let filteredComments = await comments.filter(c => sentiment.analyze(c.snippet.topLevelComment.snippet.textDisplay).score < -5);

        //     if (filteredComments.length === 0) return getComment();

        //     const randomIndex = Math.floor(Math.random() * filteredComments.length);
        //     const randomComment = filteredComments[randomIndex];

        //     const comment = randomComment.snippet.topLevelComment.snippet;
        //     console.log(randomComment.snippet.topLevelComment.snippet)
        //     console.log(1)

        //     const commentInfo = { text: comment.textDisplay, author: comment.authorDisplayName, authorPicture: comment.authorProfileImageUrl, likes: comment.likeCount, videoId: comment.videoId };
        //     console.log(commentInfo)

        //     console.log("made it")

        //     return { comment: commentInfo, video: videoInfo };
        // }).catch(async (err) => {
        //     console.log(err)

        //     return getComment();
        // })
    } catch (e) {
        console.log(e);
        return getComment( categories);
    }
}

async function main( categories ) {

    console.log("yo")

    const data = await getComment( categories );

    console.log(data)

    const commentInfo = data.comment;
    const videos = [data.video];

    for (let i = 0; i < 2; i++) {
        const videoInfo = await randomQuery( categories );
        const randomNumber = Math.floor(Math.random() * 2 + 1);
        randomNumber === 1 ? videos.push(videoInfo) : videos.unshift(videoInfo);
    }

    console.log(videos)

    console.log("al")

    const allData = { comment: commentInfo, videos: videos };

    return allData;
}

console.log("i8974r3")


module.exports = { main };

// async function channelScroll(page, distance) {
//     console.log("asfd")
//     return await page.evaluate(async (distance) => {
//         console.log("yoooooo")
//         const comments = await new Promise(async (resolve, reject) => {

//             console.log(distance)

//             window.scrollBy(0, window.innerHeight);

//             setTimeout(() => {

//                 const commentsSection = document.querySelector("#comments");
//                 console.log(commentsSection)
//                 const comments = commentsSection.querySelector("#contents").children;
//                 console.log(comments)
//                 console.log(comments.length)

//                 const formattedComments = [];

//                 for (let i = 0; i < comments.length; i++) {
//                     const comment = comments.item(i);

//                     console.log(comment)
//                     const textElement = comment.querySelector("#content-text");

//                     if (textElement !== null) {

//                         const text = textElement.textContent;

//                         console.log(text)

//                         formattedComments.push(text);
//                     }
//                 }

//                 console.log(comments);
//                 console.log(formattedComments)

//                 //#content-text

//                 console.log("hkjsfda")

//                 resolve(formattedComments);
//             }, 3000)
//         })

//         return comments;
//     }, distance)
// }


// async function getComments(num) {

//     const foundComments = [];

//     for (let i = 0; i < num; i++) {

//         const videoInfo = await randomQuery();

//         const payload = { videoId: videoInfo.videoId, sortByNewest: false }

//         console.log(2)

//         getComment();

//         const data = await ytcm.getComments(payload);
//         console.log(1)

//         const comments = data.comments;

//         if (comments.length !== 0) {
//             let filteredComments = comments.filter(c => sentiment.analyze(c.text).score < -5);

//             if (filteredComments.length !== 0) {
//                 const avaibleComments = filteredComments.length === 0 ? comments : filteredComments;

//                 const randomIndex = Math.floor(Math.random() * avaibleComments.length);
//                 const randomComment = avaibleComments[randomIndex];

//                 videoInfo.comment = randomComment;

//                 console.log(sentiment.analyze(randomComment.text).score)

//                 console.log(randomComment.text);
//                 console.log(videoInfo.url)

//                 foundComments.push(videoInfo);
//             } else {
//                 i--;
//             }
//         } else {
//             i--;
//         }
//     }

//     return foundComments;
// }