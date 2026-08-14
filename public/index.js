const guessingArea = document.getElementById("guessingArea");
const comment = document.getElementById("comment");
const videos = document.getElementById("videos");
const loadingText = document.getElementById("loadingText");
const nextButton = document.getElementById("nextButton");

const commentText = document.getElementById("commentText");
const commentThumbnail = document.getElementById("authorThumbnail");
const commentAuthor = document.getElementById("commentAuthor");
const likeCount = document.getElementById("likeCount");
const time = document.getElementById("commentTime");
const buttons = document.getElementsByClassName("button");
const filterButton = document.getElementById("filterButton");
const filterDiv = document.getElementById('filterDiv');
const applyButton = document.getElementById("applyButton");
const closeButton = document.getElementById("closeButton");
const categoriesChildren = document.getElementById("categories").children;

const button1 = document.getElementById("button1");
const button2 = document.getElementById("button2");
const button3 = document.getElementById("button3");

const enabledCategories = [];
let tempCategoires = [];

let ready = false;
let isLoading = false;
let globalSocket;

let commentInfo;
let videosInfo;

function selectButton( button ) {
    button.style.backgroundColor = "Red";
    button.style.borderColor = "White";
    button.style.color = "white";
}

function deselectButton( button ) {
    button.style.backgroundColor = "White";
    button.style.borderColor = "Red";
    button.style.color = "Black";
}

function clearSelections() {

    filterDiv.style.display = "";

    for (let i = 0; i < categoriesChildren.length; i++) {
    
        const button = categoriesChildren[i];
        const category = button.getAttribute("id");

        console.log(category)

        if (tempCategoires.indexOf(category) > -1) {
            if (enabledCategories.indexOf(category) > -1) {
                selectButton( button );
            } else {
                deselectButton( button );
            }
        }
    }

    tempCategoires = [];
    console.log("cleared")
}

function applySelections() {
    for (let i = 0; i < tempCategoires.length; i++) {
    
        const category = tempCategoires[i];
        const index = enabledCategories.indexOf(category);

        if (index > -1) {
            enabledCategories.splice(index, 1);
        } else {
            enabledCategories.push(category);
        }
    }

    clearSelections();
}

function categoryButton( button ) {

    console.log(tempCategoires)

    console.log('ljk')

    const index = tempCategoires.indexOf(button.getAttribute("id"));
    const enabledIndex = enabledCategories.indexOf(button.getAttribute("id"));

    let count = 0;

    console.log(index)

    if (enabledIndex > -1) count++;
    if (index === -1) count++;

    if (count === 1) {
        (enabledIndex > -1) ? tempCategoires.splice(index, 1) : tempCategoires.push(button.getAttribute("id"));
        selectButton( button );
    } else {
        (enabledIndex > -1) ? tempCategoires.push(button.getAttribute("id")) : tempCategoires.splice(index, 1);
        deselectButton( button );
    }
}

function loading() {
    isLoading = true;
    guessingArea.style.display = "none";
    loadingText.style.display = null;
}

function stopLoading() {
    isLoading = false;
    guessingArea.style.display = "inline";
    loadingText.style.display = "none";
}

function buttonClick() {
    if (commentInfo !== null && videosInfo !== null) {
        for (let j = 1; j <= videosInfo.length; j++) {
            console.log(j)
            const button = document.getElementById("button" + j);
            button.style.backgroundPosition = "0% 60%";
            button.setAttribute("disabled", true);

            if (commentInfo.videoId === videosInfo[j - 1].videoId) {
                button.style.backgroundColor = "lime";
            } else {
                button.style.backgroundColor = "red";
            }
        }
    }
}

function next() {
    if (isLoading) return;

    loading();

    globalSocket.send(JSON.stringify( { categories: enabledCategories } ));
}

function filterMenu() {
    filterDiv.style.display = (filterDiv.style.display === "" ? "block" : "");
}

button1.addEventListener("click", () => {
    console.log(89210890)
    buttonClick( 1 );
})

button2.addEventListener("click", () => {
    buttonClick( 2 );
})

button3.addEventListener("click", () => {
    buttonClick( 3 );
})

nextButton.addEventListener("click", () => {
    next();
})

filterButton.addEventListener("click", () => {
    filterMenu();
})

applyButton.addEventListener("click", () => {
    applySelections();
})

closeButton.addEventListener("click", () => {
    clearSelections();
})

for (let i = 0; i < categoriesChildren.length; i++) {

    const button = categoriesChildren[i];
    const buttonName = button.getAttribute("id");

    console.log(button);
    deselectButton(button);

    button.addEventListener("click", () => {
        categoryButton( button );
    })
}

function startWebSocket() {
    // LOCAL HOSTING
    let socket = new WebSocket(`ws://localhost:5500/`);
    // ONLINE HOSTING
    // let socket = new WebSocket(`wss://` + location.host + `/`);

    globalSocket = socket;

    socket.addEventListener('open', function (event) {

        ready = true;

        socket.send(JSON.stringify( { categories: enabledCategories } ));

        const intervalPing = setInterval(() => {
            if (socket.readyState !== WebSocket.OPEN) {
                clearInterval(intervalPing);
                return;
            }
            socket.send("");
        }, 5000);
    });

    socket.addEventListener("error", function (event) {
        console.log("error")
        console.log(event)
    })

    socket.addEventListener("close", function (event, reason) {
        console.log("close")
        console.log(event)
        console.log(reason)

        ready = false;

        startWebSocket();

        // movie1Output.innerHTML = "An error occured. Please refresh the page.";
        // movie2Output.innerHTML = "An error occured. Please refresh the page.";
        // simularOutput.innerHTML = "An error occured. Please refresh the page.";
    })

    socket.addEventListener('message', function (event) {

        const data = event.data;

        if (event.data === "connected") return;

        const objectData = JSON.parse(data);
        // const movieNum = objectData.num;

        commentInfo = objectData.comment;
        videosInfo = objectData.videos;

        commentText.innerHTML = commentInfo.text;
        commentThumbnail.setAttribute("src", commentInfo.authorPicture);
        commentAuthor.innerHTML = commentInfo.author;
        commentAuthor.setAttribute("href", "https://www.youtube.com/channel/" + commentInfo.authorId);
        likeCount.innerHTML = commentInfo.likes;
        time.innerHTML = commentInfo.time;

        for (let i = 1; i <= videosInfo.length; i++) {

            const arrayIndex = i - 1;

            const button = document.getElementById("button" + i);
            const picture = button.querySelector(".thumbnail");
            const title = button.querySelector(".title");
            const author = button.querySelector(".author");
            const authorThumbnail = button.querySelector(".videoAuthorThumbnail");
            const videoInfo = button.querySelector(".videoInfo");

            button.style.backgroundPosition = "top";
            button.style.backgroundColor = null;

            authorThumbnail.setAttribute("src", videosInfo[arrayIndex].authorThumbnail);
            picture.setAttribute("src", videosInfo[arrayIndex].thumbnail);
            title.innerText = videosInfo[arrayIndex].title;
            title.setAttribute("href", videosInfo[arrayIndex].url);
            author.innerText = videosInfo[arrayIndex].author.name;
            author.setAttribute("href", videosInfo[arrayIndex].author.url);
            videoInfo.innerHTML = videosInfo[arrayIndex].views + " * " + videosInfo[arrayIndex].time;
        }

        for (let j = 1; j <= videosInfo.length; j++) {
            document.getElementById("button" + j).removeAttribute("disabled")
        }

        stopLoading();
    });
}

loading();
startWebSocket();