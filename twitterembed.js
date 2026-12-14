// Hi! If you're reading this, im sure you're curious about what this all does.
// In all honesty, with the amount of changes that Twitter's made to its page structure, 
// This is very weirdly put together, because twitter's also the same! 



//Declaring browser as var for chrome compatibility
var browser = browser || chrome

//WeakSet to store references to tweets that have been processed already.
//Search complexity is O(1) and is garbage collected, so will suffice to keep track of tweets. 
const twtSet = new WeakSet();

//This is called async due to it needing to grab a stored value at runtime, and a short delay to let the tweet load in, preventing misplaced buttons.
async function tryAddButton(ShareBtn, twtURL){
  let bool = await browser.storage.sync.get("showButtons");
  if (bool.showButtons) {
    const linkBtn = createLinkButton();
    setTimeout(() => {
      ShareBtn.parentElement.insertAdjacentElement('beforebegin', linkBtn);
      linkBtn.addEventListener('click', () => handleClick(twtURL), false);
      linkBtn.addEventListener('click', () => showToast("Embedded Link Copied"));
    }, 50);
   
  }
}

//Every time a change happens on document.body, this runs.
const observer = new MutationObserver((mutations) => {

  mutations.forEach(mut => {
    for (let nod of mut.addedNodes) {
      //If added node is element, i.e. <a> <p> <div>.
      if (nod.nodeType != Node.ELEMENT_NODE) continue;
      // With Twitter's Dec 2026 update, I can't consistently grab tweets on the page through MutationObserver.
      // May revisit in the future, but this is how it'll be for now. 
      const elementList = document.querySelectorAll('li[data-index]');
      //Haha i love that twitter changes its layout every 3 months
      
      // Twitter nowadays lists their feeds as ordered lists, instead of separate articles with unique identifiers like prior.
      for (let element of elementList){
        //Select all In case of tweets that have replies on your timeline
        // Fallback to alternate way of grabbing tweet in specific circumstance of focusing tweet.
        const twts = element.querySelectorAll('div[data-href*="status"]:not([role="link"])')?.length ? element.querySelectorAll('div[data-href*="status"]:not([role="link"])') : element.querySelectorAll('article[class*="flex"]');
        for (let twt of twts) {
          if (twt != null && !twtSet.has(twt) && twt.firstElementChild.checkVisibility()) {
          twtSet.add(twt);
          const shareBtn = twt.querySelector('button[aria-label="Share"]');
          if (shareBtn == null) continue;

          //With Twitter's Dec 2026 update, tweets don't have a single, consistent standard on how to grab their URL anymore.
          const twtURL = twt.querySelector('a[href*="analytics"]').href || twt.querySelector('a[href*="status"]').href;
          tryAddButton(shareBtn, twtURL);
          
          shareBtn.addEventListener('click', () => createHandleShareClick(twtURL));
          }
        }
      }
    }
      
  });

  //Runs per-mutation, possibly could be improved.
  if (document.URL.includes("/video/") || document.URL.includes("/photo/")) {

    const mediaBar = document.querySelector('div[class="w-full relative"]');

    if (mediaBar != null && !twtSet.has(mediaBar)) { 
      twtURL = document.URL.split(/\/photo\/|\/video\//)[0];
      twtSet.add(mediaBar);
      const ShareBtn = mediaBar.querySelector('button[aria-label="Share"]');
      ShareBtn.addEventListener('click', () => createHandleShareClick(twtURL));
    }
  }
});


  function createLinkButton() {
    const btn = document.createElement('button');
    btn.className = "group x-engagement-button transition-colors hover:text-brand text-secondary";
    btn.style.width = "40px";
    btn.style.height = "40px";
    btn.style.color = "rgb(113, 118, 123)";
    const btnSpan = document.createElement("span");
    btnSpan.className = "x-engagement-pill h-9 [&>:first-child]:size-[18.75px] before:bg-brand/10 w-9 justify-center px-0";
    btn.appendChild(btnSpan);
    const svgTxt = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">
  <path d="M 13.012 9.293 L 12.08 10.222 C 12.039 10.262 12.004 10.306 11.968 10.35 C 11.957 10.363 11.948 10.378 11.938 10.39
   C 11.912 10.423 11.89 10.456 11.869 10.492 C 11.86 10.507 11.852 10.523 11.843 10.537 C 11.818 10.579 11.797 10.622 11.778 
   10.664 C 11.775 10.672 11.771 10.679 11.768 10.687 C 11.745 10.738 11.726 10.791 11.711 10.846 C 11.71 10.851 11.71 10.855 
   11.709 10.858 C 12.132 10.979 12.522 11.205 12.838 11.524 C 13.299 11.985 13.567 12.599 13.594 13.251 C 13.594 13.253 
   13.594 13.254 13.594 13.256 C 13.594 13.257 13.594 13.257 13.594 13.259 C 13.594 13.259 13.594 13.259 13.594 13.259 C
    13.625 13.984 13.349 14.695 12.833 15.209 L 11.623 16.417 C 11.621 16.42 11.618 16.421 11.617 16.424 L 8.168 19.864 C
     7.678 20.356 7.024 20.626 6.328 20.626 C 5.632 20.626 4.977 20.354 4.484 19.861 C 3.992 19.368 3.722 18.713 3.722 18.017
      C 3.723 17.32 3.994 16.665 4.486 16.173 L 7.684 12.983 C 7.675 12.956 7.669 12.928 7.66 12.899 C 7.644 12.844 7.629 12.787
       7.614 12.732 C 7.586 12.627 7.561 12.522 7.539 12.416 C 7.527 12.357 7.514 12.298 7.504 12.237 C 7.486 12.126 7.47 12.015
        7.458 11.903 C 7.452 11.85 7.444 11.797 7.439 11.745 C 7.425 11.58 7.416 11.414 7.416 11.246 C 7.416 11.122 7.421 10.998 
        7.43 10.874 C 7.433 10.831 7.437 10.79 7.441 10.749 C 7.449 10.667 7.456 10.584 7.468 10.502 C 7.469 10.489 7.469 10.476 
        7.471 10.462 L 3.12 14.805 C 1.348 16.573 1.345 19.454 3.113 21.227 C 3.971 22.087 5.113 22.561 6.328 22.561 C 7.539 22.561
         8.677 22.089 9.535 21.233 L 14.2 16.579 C 14.52 16.262 14.788 15.899 15 15.504 C 15.509 14.546 15.656 13.451 15.431 12.407 
         C 15.379 12.166 15.308 11.928 15.216 11.694 C 14.988 11.118 14.649 10.599 14.208 10.157 C 13.854 9.802 13.453 9.513 13.012 9.293" style="stroke-width: 1px;"></path>
  <path d="M 8.58 10.94 C 8.572 11.041 8.568 11.144 8.568 11.248 C 8.568 11.828 8.673 12.392 8.884 12.922 C 9.11 13.498 9.451 14.016 
  9.894 14.46 C 10.247 14.815 10.648 15.104 11.089 15.323 L 12.021 14.394 C 12.061 14.354 12.098 14.31 12.134 14.264 C 12.145 14.251 
  12.156 14.237 12.166 14.221 C 12.188 14.19 12.211 14.158 12.232 14.124 C 12.242 14.106 12.252 14.088 12.262 14.071 C 12.281 14.037
   12.298 14.003 12.314 13.967 C 12.321 13.95 12.33 13.933 12.336 13.916 C 12.355 13.871 12.37 13.826 12.385 13.779 C 12.386 13.773 
   12.389 13.765 12.392 13.759 C 11.97 13.638 11.582 13.412 11.264 13.093 C 10.809 12.639 10.542 12.038 10.508 11.397 C 10.508 11.389 
   10.507 11.381 10.505 11.373 C 10.504 11.333 10.502 11.291 10.502 11.251 C 10.504 10.552 10.776 9.898 11.267 9.407 L 15.933 4.753 C 
   16.426 4.261 17.08 3.991 17.775 3.991 C 18.472 3.991 19.125 4.263 19.619 4.756 C 20.633 5.774 20.631 7.428 19.615 8.442 L 16.415 11.634 
   C 16.429 11.67 16.437 11.708 16.447 11.745 C 16.463 11.797 16.48 11.851 16.494 11.906 C 16.506 11.952 16.517 11.999 16.529 12.046 C 16.541 
   12.101 16.556 12.157 16.566 12.212 C 16.575 12.259 16.584 12.306 16.593 12.353 C 16.603 12.41 16.613 12.466 16.621 12.522 C 16.628 12.569 
   16.634 12.618 16.64 12.664 C 16.647 12.72 16.653 12.776 16.659 12.832 C 16.663 12.88 16.667 12.928 16.669 12.975 C 16.674 13.033 16.677 13.087 
   16.68 13.143 C 16.681 13.192 16.682 13.241 16.683 13.29 C 16.683 13.344 16.683 13.399 16.683 13.455 C 16.682 13.504 16.681 13.553 16.678 13.601 
   C 16.675 13.657 16.674 13.711 16.669 13.765 C 16.666 13.814 16.662 13.864 16.657 13.914 C 16.652 13.967 16.646 14.022 16.64 14.075 C 16.635 14.101 
   16.634 14.127 16.631 14.152 L 20.981 9.811 C 21.839 8.956 22.311 7.816 22.313 6.601 C 22.314 5.387 21.844 4.246 20.989 3.39 C 20.132 2.53 18.989 2.056 
   17.775 2.056 C 16.563 2.056 15.423 2.528 14.566 3.384 L 9.901 8.038 C 9.58 8.358 9.311 8.72 9.098 9.113 C 9.098 9.113 9.098 9.113 9.098 9.113 C 8.8 9.674 
   8.623 10.298 8.58 10.94" style="stroke-width: 1px;"></path>
</svg>`;
    const parser = new DOMParser();
    const svg = parser.parseFromString(svgTxt, 'image/svg+xml').documentElement;
    svg.setAttribute("fill", "currentColor");
    svg.setAttribute("display", "flex");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", "1em");
    svg.setAttribute("height", "1em");
    const color = svg.style.color;
    btn.addEventListener('mouseenter', () => { svg.style.color = "var(--x-fg-brand)"});
    btn.addEventListener('mouseleave', () => { svg.style.color = color});
    btnSpan.appendChild(svg);
    return btn;
  }



  function createHandleShareClick(link) {
    
    // handle after the menu triggers
    //Likely needs to be replaced, waiting a few ms instead of waiting for associated event may be inefficient despite this is only called when clicking
    setTimeout(() => {
      //Find cleaner way of selecting these if possible
      const menuItem = document.querySelectorAll('div[role="menuitem"]');
      if (menuItem === null) return null;
      for (const button of menuItem) {
        const menuText = button.querySelector('div');
        if (menuText.textContent == "Copy link"){
          menuText.textContent = 'Copy Embed';
          button.addEventListener('click', () => handleClick(link), false);
          break;
        }
    }
  },1);
            
  }
    function handleClick(link) {
      // update the clipboard after Twitter's copy fires
      setTimeout(async function hookToClipboard() {
        writeToClipboard(link)
      }, 1);
    }

  
  // shared clipboard function
  async function writeToClipboard (text) {
    try {
      const link = await getvxTweetLink(text);
      await navigator.clipboard.writeText(link);
    } catch (e) {
      // ignore error
      console.error(e);
    }
  }

  
  // shared function to get valid link from string
  async function getvxTweetLink (text) {
    var stored_embed = await browser.storage.sync.get("embedLink")
    //If stored embedLink is empty or corrupted, default to "vxtwitter"
    var embedDomain = stored_embed.embedLink || "vxtwitter" 
    const link = text.match(/^http.*\/\d+/)[0]

    if (!link) return link;
    //URLs appended with 'photo' dont show all photos in tweet when embedding, this line prunes them.
    const trimLink = link.split('/photo')[0]
    const splitLink = trimLink.split('x.com')
    return `${splitLink[0]}${embedDomain}.com${splitLink[1]}`;
  }
  

  // keyboard shortcut for the current page :o
  document.addEventListener('keydown', handleKeyDown)
  
  function handleKeyDown(event) {
    const isCtrlOrCmd = event.ctrlKey || event.metaKey
    const isC = event.key.toLowerCase() === 'c'
    const isSelecting = window.getSelection().toString() !== ''
    if (!isSelecting && isCtrlOrCmd && isC) {
      // write current url, if valid, to clipboard
      writeToClipboard(window.location.href)
    }
  }

// Shows a Toast message mimicking Twitter's own to give visual feedback if using the "Quick-Share" button.
function showToast(message) {
    const oldToast = document.getElementById('copilot-custom-toast');
    if (oldToast) oldToast.remove();
    const ol = document.createElement('ol');
    ol.className = 'flex justify-center [@media(max-width:600px)]:!inset-x-0 [@media(max-width:600px)]:!w-full [@media(max-width:600px)]:!max-w-none';
    ol.style = "--front-toast-height: 44px; --width: 420px; --gap: 14px; width: max-content; max-width: 420px; --offset-top: 24px; --offset-right: 24px; --offset-bottom: calc(var(--x-cookie-banner-clearance, 0px) + max(24px, calc(var(--safe-area-bottom, 0px) + var(--x-toast-clearance, var(--x-bottom-bar-clearance, 0px))))); --offset-left: 24px; --mobile-offset-top: 16px; --mobile-offset-right: 16px; --mobile-offset-bottom: calc(max(var(--safe-area-bottom, 0px), var(--x-cookie-banner-clearance, 0px)) + var(--x-toast-clearance, calc(var(--x-bottom-bar-clearance, 0px) + 16px))); --mobile-offset-left: 16px;";
    ol.style.transition = 'opacity 170ms cubic-bezier(0,0,1,1)';
    ol.style.opacity = "1";
    ol.id = 'copilot-custom-toast';
    ol.setAttribute("data-y-position", "bottom");
    ol.setAttribute("data-x-position", "center");
    ol.setAttribute("tabindex","-1");
    ol.setAttribute("dir","ltr");
    ol.setAttribute("data-sonner-theme", "light");
    ol.setAttribute("data-sonner-toaster", "true");
    const li = document.createElement('li');
    li.className = 'mx-auto w-max max-w-[420px] shrink-0 rounded-md bg-[var(--x-toast-bg)] text-body text-on-color backdrop-blur-md border-none shadow-toast [@media(max-width:600px)]:!left-1/2 [@media(max-width:600px)]:!right-auto [@media(max-width:600px)]:!w-max [@media(max-width:600px)]:!max-w-[min(420px,calc(100%-32px))] [@media(max-width:600px)]:!translate-x-[-50%]';
    li.style = '--index: 0; --toasts-before: 0; --z-index: 1; --offset: 0px; --initial-height: 44px;';
    li.setAttribute("tabindex", "0");
    li.setAttribute("data-styled", "false");
    li.setAttribute("data-mounted", "true");

    const mid1 = document.createElement('div');
    mid1.className = 'block w-max max-w-full';
    const mid2 = document.createElement('div');
    mid2.className = 'block w-max max-w-full';
    const mid3 = document.createElement('div');
    mid3.className = 'flex w-max max-w-full p-3 flex-col gap-2';
    const mid4 = document.createElement('div');
    mid4.className = "flex w-max max-w-full min-w-0 items-center justify-center gap-2";
    const mid5 = document.createElement('div');
    mid5.className = "flex max-w-full min-w-0 flex-col";
    const msgSpan = document.createElement('span');
    msgSpan.className = 'text-body font-medium';
    msgSpan.textContent = message;
    mid5.appendChild(msgSpan);
    mid4.appendChild(mid5);
    mid3.appendChild(mid4);
    mid2.appendChild(mid3);
    mid1.appendChild(mid2);
    li.appendChild(mid1);
    ol.appendChild(li);
    document.body.appendChild(ol);
    setTimeout(() => {
        ol.style.opacity = '0';
        setTimeout(() => {
            ol.remove();
        }, 200);
    }, 5000);
}

observer.observe(document.body, { childList: true, subtree: true});
