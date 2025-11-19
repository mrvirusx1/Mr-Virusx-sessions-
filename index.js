const {
    default: makeWASocket,
    useMultiFileAuthState
} = require("@whiskeysockets/baileys");
const express = require("express");
const qrcode = require("qrcode");
const cors = require("cors");
const fs = require("fs");

const app = express();
app.use(cors());
app.use(express.json());

let QR_DATA = "WAITING";

app.get("/", (req, res) => {
    res.send("🔥 MRVIRUSX SESSION GENERATOR IS RUNNING");
});

app.get("/get-qr", async (req, res) => {
    if (!QR_DATA || QR_DATA === "WAITING") {
        return res.json({ status: false, message: "QR NOT READY" });
    }

    const QR_IMAGE = await qrcode.toDataURL(QR_DATA);
    res.json({
        status: true,
        qr: QR_IMAGE
    });
});

async function start() {
    const { state, saveCreds } = await useMultiFileAuthState("./session");

    const sock = makeWASocket({
        printQRInTerminal: true,
        auth: state
    });

    sock.ev.on("connection.update", (update) => {
        const { qr, connection } = update;

        if (qr) {
            QR_DATA = qr;
        }

        if (connection === "open") {
            console.log("SESSION GENERATED SUCCESSFULLY!");
            if (fs.existsSync("./session/creds.json")) {
                console.log("🔥 SESSION FILE CREATED!");
            }
        }
    });

    sock.ev.on("creds.update", saveCreds);
}

start();

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log("SERVER STARTED ON PORT " + PORT);
});
