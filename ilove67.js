// Reads and displays a previously saved sentence, if the page has a #saved element.
const savedSentence = localStorage.getItem("myFigSentence");
if (savedSentence) {
    const savedElement = document.getElementById("saved");
    if (savedElement) {
        savedElement.textContent = "Saved: " + savedSentence;
    }
}

// Watches for a sequence of keyboard letters and runs a callback when matched.
function enableSecretLetterCode(secretLetters, callback) {
    const typedLetters = [];

    document.addEventListener("keydown", function (event) {
        typedLetters.push(event.key.toUpperCase());

        if (typedLetters.length > secretLetters.length) {
            typedLetters.shift();
        }

        const enteredCode = typedLetters.join("");
        const expectedCode = secretLetters.join("").toUpperCase();

        if (enteredCode === expectedCode) {
            callback();
            typedLetters.length = 0;
        }
    });
}

// Opens the Arcade application in a separate window and builds its interface.
function newWindow() {
    const popup = window.open("");

    if (!popup) {
        window.location.href = "https://api-titanium-network.xyz";
        return;
    }

    popup.document.head.innerHTML = `<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<link href="https://fonts.googleapis.com/css2?family=Pixelify+Sans&display=swap" rel="stylesheet">
<link href="https://fonts.googleapis.com/css2?family=Press+Start+2P&display=swap" rel="stylesheet">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@arcade-v/arcade_v/navigation/style.css">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">`;
    popup.document.body.innerHTML = `<ul class="navbar">
  <li>
    <a aria-label="Home"
       onclick="changePageContent('https://cdn.jsdelivr.net/npm/@arcade-v/arcade_v/navigation/home.html', () => {
         appendScript('https://cdn.jsdelivr.net/npm/@arcade-v/arcade_v/navigation/home.js', () => {
           if (typeof displayRandomQuote === 'function') displayRandomQuote();
         });
         appendScript('https://cdn.jsdelivr.net/npm/@arcade-v/arcade_v/navigation/customization.js');
       });">
      <i class="fas fa-home nav-icon"></i> Home
    </a>
  </li>

  <li>
    <a aria-label="Games"
       onclick="changePageContent('https://cdn.jsdelivr.net/npm/@arcade-v/arcade_v/navigation/games/games.html', () => {
         appendScript('https://cdn.jsdelivr.net/npm/@arcade-v/arcade_v/navigation/games/games.js', () => {
           if (typeof fetchGames === 'function') {
             fetchGames('https://cdn.jsdelivr.net/npm/@arcade-v/arcade_v/navigation/games/games.json');
           }
         });
         appendScript('https://cdn.jsdelivr.net/npm/@arcade-v/arcade_v/navigation/customization.js');
       });">
      <i class="fas fa-gamepad nav-icon"></i> Games
    </a>
  </li>

  <li>
    <a aria-label="Apps"
       onclick="changePageContent('https://cdn.jsdelivr.net/npm/@arcade-v/arcade_v/navigation/games/apps.html', () => {
         appendScript('https://cdn.jsdelivr.net/npm/@arcade-v/arcade_v/navigation/games/games.js', () => {
           if (typeof fetchGames === 'function') {
             fetchGames('https://cdn.jsdelivr.net/npm/@arcade-v/arcade_v/navigation/games/apps.json');
           }
         });
         appendScript('https://cdn.jsdelivr.net/npm/@arcade-v/arcade_v/navigation/customization.js');
       });">
      <i class="fas fa-mobile-alt nav-icon"></i> Apps
    </a>
  </li>

  <li>
    <a aria-label="Settings"
       onclick="changePageContent('https://cdn.jsdelivr.net/npm/@arcade-v/arcade_v/navigation/settings.html'); appendScript('https://cdn.jsdelivr.net/npm/@arcade-v/arcade_v/navigation/customization.js');">
      <i class="fas fa-cog nav-icon"></i> Settings
    </a>
  </li>

  <li>
    <a aria-label="Fullscreen" onclick="triggerFullscreen()">
      <i class="fas fa-expand nav-icon"></i> Fullscreen
    </a>
  </li>
</ul>

<div id="content-container" class="content-container"></div>
<iframe id="Game" frameborder="0" allow="fullscreen"></iframe>

<div id="spinner">
  <div class="spinner-icon"></div>
</div>`;

    const applicationScript = popup.document.createElement("script");
    applicationScript.textContent = `// Arcade 5 popup application.
// This is the readable equivalent of the obfuscated script.

function changeIframeContent(page) {
    document.getElementById("Game").src = page;
    updateActiveLink(page);
    document.getElementById("content-container").style.display = "none";
}

function loadBlobContent(url) {
    loadPageContent(url, function (content) {
        const blob = new Blob([content], { type: "text/html" });
        const iframe = document.getElementById("Game");

        iframe.src = URL.createObjectURL(blob);
        updateActiveLink(url);
        document.getElementById("content-container").style.display = "none";
        document.getElementById("Game").style.display = "block";
    });
}

function loadPageContent(url, callback) {
    const request = new XMLHttpRequest();

    document.getElementById("spinner").style.display = "flex";

    const cacheBustedUrl =
        url + (url.includes("?") ? "&" : "?") +
        "nocache=" + Date.now();

    request.onreadystatechange = function () {
        if (request.readyState !== 4) return;

        document.getElementById("spinner").style.display = "none";

        if (request.status === 200) {
            callback(request.responseText);
        } else {
            console.error("Failed to load:", url);
        }
    };

    request.open("GET", cacheBustedUrl, true);
    request.send();
}

function triggerFullscreen() {
    const contentContainer = document.querySelector(".content-container");
    const iframe = document.getElementById("Game");

    const contentIsVisible =
        contentContainer &&
        contentContainer.offsetWidth > 0 &&
        contentContainer.offsetHeight > 0;

    const target = contentIsVisible ? contentContainer : iframe;
    if (!target) return;

    if (target.requestFullscreen) {
        target.requestFullscreen();
    } else if (target.mozRequestFullScreen) {
        target.mozRequestFullScreen();
    } else if (target.webkitRequestFullscreen) {
        target.webkitRequestFullscreen();
    } else if (target.msRequestFullscreen) {
        target.msRequestFullscreen();
    }
}

function changePageContent(url, callback = null) {
    loadPageContent(url, function (content) {
        document.getElementById("content-container").innerHTML = content;

        const iframe = document.getElementById("Game");
        iframe.src = "about:blank";

        if (callback) callback();
    });

    updateActiveLink(url);

    document.getElementById("Game").style.display = "none";
    document.getElementById("content-container").style.display = "block";
}

function appendScript(url, callback = null) {
    const script = document.createElement("script");
    script.src = url;
    script.type = "text/javascript";

    script.onload = function () {
        if (callback) callback();
    };

    script.onerror = function () {
        console.error("Failed to load script:", url);
    };

    document.body.appendChild(script);
}

function loadGamesMenu() {
    changePageContent(
        "https://cdn.jsdelivr.net/npm/@arcade-v/arcade_v/navigation/games/games.html",
        function () {
            appendScript(
                "https://cdn.jsdelivr.net/npm/@arcade-v/arcade_v/navigation/games/games.js",
                function () {
                    if (typeof fetchGames === "function") {
                        fetchGames();
                    }
                }
            );

            appendScript(
                "https://cdn.jsdelivr.net/npm/@arcade-v/arcade_v/navigation/customization.js"
            );
        }
    );
}

function updateActiveLink(url) {
    document.querySelectorAll("ul li a").forEach(function (link) {
        link.classList.remove("active");
    });

    const activeLink = document.querySelector(
        'a[onclick*="' + url + '"]'
    );

    if (activeLink) {
        activeLink.classList.add("active");
        document.getElementById("Game").style.display = "block";
    }
}

// Expose the functions on the popup window. The navigation uses inline
// onclick attributes, which resolve function names through window.
window.changePageContent = changePageContent;
window.appendScript = appendScript;
window.triggerFullscreen = triggerFullscreen;
window.changeIframeContent = changeIframeContent;
window.loadBlobContent = loadBlobContent;
window.loadPageContent = loadPageContent;
window.updateActiveLink = updateActiveLink;

// Load the home page when the popup application starts.
changePageContent(
    "https://cdn.jsdelivr.net/gh/ever53928-png/supersigarizz@main/home.html",
    function () {
        appendScript(
            "https://cdn.jsdelivr.net/npm/@arcade-v/arcade_v/navigation/home.js",
            function () {
                if (typeof displayRandomQuote === "function") {
                    displayRandomQuote();
                }
            }
        );

        appendScript(
            "https://cdn.jsdelivr.net/gh/ever53928-png/supersigarizz@main/customization.js"
        );
    }
);

// Set defaults only when the corresponding setting does not exist.
if (localStorage.getItem("faviconSrc") === null) {
    localStorage.setItem(
        "faviconSrc",
        "https://gitlab.com/arcade_v/arcade_v_images/-/raw/main/favicon/logo.png"
    );
}

if (localStorage.getItem("pageTitle") === null) {
    localStorage.setItem("pageTitle", "Arcade 5");
}

if (localStorage.getItem("userFont") === null) {
    localStorage.setItem("userFont", "Pixelify Sans");
}`;
    popup.document.head.appendChild(applicationScript);
}

// The hidden keyboard shortcut that opens Arcade 5.
enableSecretLetterCode(["Z", "M", "G"], newWindow);
