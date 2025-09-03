import { v4 as uuidv4 } from 'uuid';
import assert from "assert"
import { generateSecretKey, getPublicKey, finalizeEvent, verifyEvent } from 'nostr-tools/pure'

// const wsPublish = new WebSocket("ws://localhost:9090")
// let kind_stats = {}

// const wsListen = new WebSocket("https://archive.mememaps.net/")
const wsListen = new WebSocket("http://localhost:9095")

let filter = {"authors":["00000000507f1a27b43d2c47da2ee826378dba007501d66691fada36fa931856","000000005e9dda01479c76c5f4fccbaebe4e7856e02f8e85adba05ad62ad6927","00000000827ffaa94bfea288c3dfce4422c794fbb96625b6b31e9049f729d700","00000000abb6793b6b7da89bf42eb9e659e0d31aac9bb0fa34a99e268e708f47","00000001fc52245d2da96009b6827e896d583ee5189ae26509df7ec51e5eed21","0000000ec7102e16ef50c38a43d130b342829e1fd30cd951017ca6dc803666ab","00000017c61ccde5cd336346ec69a78ad8e6cdf99485637cc48439e0eb437582","000002de954405f6471e92ef46027059271c9fd80dadba406b0caca3c05780a7","0000065e746c88a7f38fb9af4088d1616a1f140e7653fe0aa294d6ec9b5b4c75","00009483d5e84e8850e5430654e61802fd2838cdf0ffa8fe774b4e9a63f52428","0002aa61727f8cd4c3f9af30162618d1f5babb6f7e7c87bae0572590d576ff99","0002df63de56bc3360c985f02cd94de9e50abf0580d8bee4c448a97df55e1bec","001863c7837dc05c768e4ed8d6ab2dd65d5f6af9df7e2a93190acf7f4a915c7a","001aa0dac3226fe232e5499ebd124d8ad57cdc6fe8f47221858929c01810a877","001b5b0b5b02e31462d2913928f3bbef91ca79c5976758b3a791d6b9e6165c1c","001ef48230bb02753495366cf3499fab9f50525d9bce805c91849e4adb400f3a","0021984a307846dc1bc0670e9d1b533768f7347f2e74c172c7a1631581c51cb8","00228e988aaff643419352bc894e670cc584466791bc2b6136185696850b23cf","0026a5f1c6f54f53de50d4a83de647259c821dbbd606fd240d071546b46b5a39","0028f12f8359ab382b89575ab568380ef22afb832b61aed52eef4d4e532c1c67"]}

wsListen.addEventListener('open', async function (event) {
    wsListen.send(JSON.stringify([
        "REQ",
        String(uuidv4()),
        filter,
    ]));
});
wsListen.addEventListener('message', function (event) {
    console.log(`wsListen Message ${event.data}`)
})