const express = require("express");
const app = express();
const server = require("http").createServer( app );
const WebSocket = require("ws");

const { connection, close } = require("./socketHandler");
const { main } = require("./getData");

function createWebSocket() {
    console.log("a")

    let wss = new WebSocket.WebSocketServer({ server: server });

    wss.on("close", function() {
        console.log("closed on server");

        wss = null;

        createWebSocket();
    })

    wss.on("error", function() {
        console.log("yuiy")
    })

    wss.on("connection", connection);

}

createWebSocket();

app.use(express.static("./public"));
app.use(express.urlencoded({ extended: true }))

const port = process.env.PORT || 5500;

server.listen( port );



