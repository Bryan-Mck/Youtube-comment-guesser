const events = require("events");

async function connection(ws) {

    console.log(";sdlkjaf")
    ws.on("message", async function (data) {

        if (data + "" === "") return;

        console.log(data)

        const objectData = JSON.parse(data);
        const categories = objectData["categories"];

        console.log(categories)
        console.log(objectData)

        if (categories) {

            const { main } = require("./getData");

            console.log("made it")

            const videosData = await main( categories );

            console.log(videosData)

            console.log("finish get data")

            ws.send(JSON.stringify(videosData));
        }
    })
}

module.exports = { connection };