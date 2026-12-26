// Shockwave game loader for dirplayer. Usage:
//   <script src="shockwave.js" data-dir="content/<original host>/<original path>/"
//     data-launch='"{dir}wrapper.dcr" --do "member(&apos;gameUrl&apos;).text = &apos;{dir}game.dcr&apos;"'
//     data-width="800" data-height="600"></script>
// data-launch is the game's Flashpoint launch command; {dir} becomes the absolute URL of data-dir.
// data-flash-wait (ms, default 0, max 3000) is how long each Flash menu gets to start before the game fills it in.
// Set it to 3000 if menus show "undefined" or "NaN"; leave it out otherwise, because every menu waits the full time.
// The player is loaded from dirplayer/ next to this file.
const s = document.currentScript;
const dir = new URL(s.dataset.dir, location.href).href;
const command = s.dataset.launch.replaceAll("{dir}", dir);
const playerUrl = new URL("dirplayer/dirplayer-polyfill.js", s.src).href;

document.head.insertAdjacentHTML("beforeend",
  "<style>html,body{margin:0;background:#000}body{display:flex;align-items:center;justify-content:center;min-height:100vh}</style>");

addEventListener("DOMContentLoaded", () => {
  const host = document.createElement("div");
  host.dataset.launchCommand = command; // dirplayer reads the launch command from this attribute
  const embed = document.createElement("embed");
  embed.src = command.match(/^"([^"]+)"/)[1];
  embed.width = s.dataset.width || 800;
  embed.height = s.dataset.height || 600;
  embed.type = "application/x-director";
  host.append(embed);
  const msg = document.createElement("p");
  msg.textContent = "Loading the Shockwave player...";
  msg.style = "color:#fff;font:600 15px sans-serif";
  document.body.append(msg);

  const player = document.createElement("script");
  player.src = playerUrl;
  player.dataset.manualInit = "";
  player.onload = () => {
    // The menus' Flash never answers dirplayer's ActionScript probe, so it always waits this long.
    DirPlayer.configureFlash({ asInitWaitMs: +(s.dataset.flashWait || 0) });
    msg.replaceWith(host); // not earlier: until the player takes over, Chrome says "This plug-in is not supported"
    DirPlayer.init();
  };
  player.onerror = () => { msg.textContent = "Couldn't load the Shockwave player. Check your connection and reload."; };
  document.body.append(player);
});
