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
    ShareBtn.parentElement.parentElement.insertAdjacentElement('beforebegin', linkBtn);
    linkBtn.addEventListener('click', () => handleClick(twtURL), false);
    linkBtn.addEventListener('click', () => showToast("Embedded Link Copied"));}, 50);
   
  }
}

//Every time a change happens on document.body, this runs.
const observer = new MutationObserver((mutations) => {
  mutations.forEach(mut => {
    mut.addedNodes.forEach(nod => {
      //If node is element, i.e. <a> <p> <div>.
      if (nod.nodeType === Node.ELEMENT_NODE) {
        //Avoids a lot of repeat processing if we only select closest query instead of all children, as addedNodes has references to articles in multiple entries.
        const twt = nod.querySelector('article[data-testid="tweet"]');
        //If tweet is defined and hasn't been processed yet
        if(twt != null && !twtSet.has(twt)) {
          twtSet.add(twt);
          //Tweets all contain at least one of these, and luckily, QT do not. This may select media, but "/photo" can be trimmed off later if needed.
          const twtURL = twt.querySelector('a[href*="status"]').href;
          const ShareBtn = twt.querySelector('[aria-label="Share post"]');
          tryAddButton(ShareBtn, twtURL);
         
          ShareBtn.addEventListener('click', () => createHandleShareClick(twtURL));
        }
             
      }
    });
  });
  //Runs per-mutation, possibly could be improved.
  if (document.URL.includes("/video/") || document.URL.includes("/photo/")) {

    const mediaBar = document.querySelector('div[aria-label*="likes"]');

    if (mediaBar != null && !twtSet.has(mediaBar)) { 
      twtURL = document.URL.split(/\/photo\/|\/video\//)[0];
      twtSet.add(mediaBar);
      const ShareBtn = mediaBar.querySelector('button[aria-label="Share post"]');
      ShareBtn.addEventListener('click', () => createHandleShareClick(twtURL));
    }
  }
});


  function createLinkButton() {
    const btn = document.createElement('button');
    btn.className = "css-g5y9jx r-1777fci r-bt1l66 r-bztko3 r-lrvibr r-1loqt21 r-1ny4l3l";
    btn.style.backgroundColor = "rgba(0,0,0,0)";
    btn.style.marginRight = "10px";
    btn.style.borderRadius = "5px";
    btn.style.transition = 'background-color 0.2s ease-in-out, color 0.2s ease-in-out';
    btn.style.color = "rgb(113, 118, 123)";
    btn.addEventListener('mouseover', () => {btn.style.backgroundColor = 'rgba(29, 155, 240,0.1)'; btn.style.color = "rgb(29, 155, 240)"});
    btn.addEventListener('mouseout', () => {btn.style.backgroundColor = 'rgba(0,0,0,0)'; btn.style.color = "rgb(113, 118, 123)"});
    const svgTxt = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 24 24" aria-hidden="true" class="r-4qtqp9 r-yyyyoo r-dnmrzs r-bnwqim r-lrvibr r-m6rgpd r-50lct3 r-1srniue">
  <path fill="currentcolor" d="M 13.012 9.293 L 12.08 10.222 C 12.039 10.262 12.004 10.306 11.968 10.35 C 11.957 10.363 11.948 10.378 11.938 10.39 C 11.912 10.423 11.89 10.456 11.869 10.492 C 11.86 10.507 11.852 10.523 11.843 10.537 C 11.818 10.579 11.797 10.622 11.778 10.664 C 11.775 10.672 11.771 10.679 11.768 10.687 C 11.745 10.738 11.726 10.791 11.711 10.846 C 11.71 10.851 11.71 10.855 11.709 10.858 C 12.132 10.979 12.522 11.205 12.838 11.524 C 13.299 11.985 13.567 12.599 13.594 13.251 C 13.594 13.253 13.594 13.254 13.594 13.256 C 13.594 13.257 13.594 13.257 13.594 13.259 C 13.594 13.259 13.594 13.259 13.594 13.259 C 13.625 13.984 13.349 14.695 12.833 15.209 L 11.623 16.417 C 11.621 16.42 11.618 16.421 11.617 16.424 L 8.168 19.864 C 7.678 20.356 7.024 20.626 6.328 20.626 C 5.632 20.626 4.977 20.354 4.484 19.861 C 3.992 19.368 3.722 18.713 3.722 18.017 C 3.723 17.32 3.994 16.665 4.486 16.173 L 7.684 12.983 C 7.675 12.956 7.669 12.928 7.66 12.899 C 7.644 12.844 7.629 12.787 7.614 12.732 C 7.586 12.627 7.561 12.522 7.539 12.416 C 7.527 12.357 7.514 12.298 7.504 12.237 C 7.486 12.126 7.47 12.015 7.458 11.903 C 7.452 11.85 7.444 11.797 7.439 11.745 C 7.425 11.58 7.416 11.414 7.416 11.246 C 7.416 11.122 7.421 10.998 7.43 10.874 C 7.433 10.831 7.437 10.79 7.441 10.749 C 7.449 10.667 7.456 10.584 7.468 10.502 C 7.469 10.489 7.469 10.476 7.471 10.462 L 3.12 14.805 C 1.348 16.573 1.345 19.454 3.113 21.227 C 3.971 22.087 5.113 22.561 6.328 22.561 C 7.539 22.561 8.677 22.089 9.535 21.233 L 14.2 16.579 C 14.52 16.262 14.788 15.899 15 15.504 C 15.509 14.546 15.656 13.451 15.431 12.407 C 15.379 12.166 15.308 11.928 15.216 11.694 C 14.988 11.118 14.649 10.599 14.208 10.157 C 13.854 9.802 13.453 9.513 13.012 9.293" style="stroke-width: 1px;"></path>
  <path d="M 8.58 10.94 C 8.572 11.041 8.568 11.144 8.568 11.248 C 8.568 11.828 8.673 12.392 8.884 12.922 C 9.11 13.498 9.451 14.016 9.894 14.46 C 10.247 14.815 10.648 15.104 11.089 15.323 L 12.021 14.394 C 12.061 14.354 12.098 14.31 12.134 14.264 C 12.145 14.251 12.156 14.237 12.166 14.221 C 12.188 14.19 12.211 14.158 12.232 14.124 C 12.242 14.106 12.252 14.088 12.262 14.071 C 12.281 14.037 12.298 14.003 12.314 13.967 C 12.321 13.95 12.33 13.933 12.336 13.916 C 12.355 13.871 12.37 13.826 12.385 13.779 C 12.386 13.773 12.389 13.765 12.392 13.759 C 11.97 13.638 11.582 13.412 11.264 13.093 C 10.809 12.639 10.542 12.038 10.508 11.397 C 10.508 11.389 10.507 11.381 10.505 11.373 C 10.504 11.333 10.502 11.291 10.502 11.251 C 10.504 10.552 10.776 9.898 11.267 9.407 L 15.933 4.753 C 16.426 4.261 17.08 3.991 17.775 3.991 C 18.472 3.991 19.125 4.263 19.619 4.756 C 20.633 5.774 20.631 7.428 19.615 8.442 L 16.415 11.634 C 16.429 11.67 16.437 11.708 16.447 11.745 C 16.463 11.797 16.48 11.851 16.494 11.906 C 16.506 11.952 16.517 11.999 16.529 12.046 C 16.541 12.101 16.556 12.157 16.566 12.212 C 16.575 12.259 16.584 12.306 16.593 12.353 C 16.603 12.41 16.613 12.466 16.621 12.522 C 16.628 12.569 16.634 12.618 16.64 12.664 C 16.647 12.72 16.653 12.776 16.659 12.832 C 16.663 12.88 16.667 12.928 16.669 12.975 C 16.674 13.033 16.677 13.087 16.68 13.143 C 16.681 13.192 16.682 13.241 16.683 13.29 C 16.683 13.344 16.683 13.399 16.683 13.455 C 16.682 13.504 16.681 13.553 16.678 13.601 C 16.675 13.657 16.674 13.711 16.669 13.765 C 16.666 13.814 16.662 13.864 16.657 13.914 C 16.652 13.967 16.646 14.022 16.64 14.075 C 16.635 14.101 16.634 14.127 16.631 14.152 L 20.981 9.811 C 21.839 8.956 22.311 7.816 22.313 6.601 C 22.314 5.387 21.844 4.246 20.989 3.39 C 20.132 2.53 18.989 2.056 17.775 2.056 C 16.563 2.056 15.423 2.528 14.566 3.384 L 9.901 8.038 C 9.58 8.358 9.311 8.72 9.098 9.113 C 9.098 9.113 9.098 9.113 9.098 9.113 C 8.8 9.674 8.623 10.298 8.58 10.94" style="stroke-width: 1px;"></path>
</svg>`;
    const parser = new DOMParser();
    const svg = parser.parseFromString(svgTxt, 'image/svg+xml').documentElement;
    btn.appendChild(svg);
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
        const menuText = button.querySelector('span');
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

  // I needed a little bit of visual feedback, found an extension by Akuma no Tsubasa that has a Toast that looks the same as twitter's.
  function showToast(message) {
    const oldToast = document.getElementById('copilot-custom-toast');
    if (oldToast) oldToast.remove();
    const outer = document.createElement('div');
    outer.className = 'css-175oi2r r-aqfbo4 r-zchlnj r-1d2f490 r-1xcajam r-1p0dtai r-12vffkv';
    outer.style.position = 'fixed';
    outer.style.left = '0';
    outer.style.right = '0';
    outer.style.bottom = '0';
    outer.style.zIndex = '99999';
    outer.id = 'copilot-custom-toast';
    const mid1 = document.createElement('div');
    mid1.className = 'css-175oi2r r-12vffkv';
    const mid2 = document.createElement('div');
    mid2.className = 'css-175oi2r r-12vffkv';
    const mid3 = document.createElement('div');
    mid3.className = 'css-175oi2r r-633pao r-f8sm7e r-13qz1uu r-1ye8kvj';
    mid3.style.width = "fit-content";
    const toast = document.createElement('div');
    toast.setAttribute('role', 'alert');
    toast.setAttribute('data-testid', 'toast');
    toast.className = 'css-175oi2r r-1awozwy r-l5o3uw r-18u37iz r-1wtj0ep r-xyw6el r-105ug2t r-yz1j6i r-1kihuf0 r-z2wwpe r-zd98yo';
    toast.style.transition = 'opacity 170ms cubic-bezier(0,0,1,1)';
    toast.style.opacity = '1';
    const msgDiv = document.createElement('div');
    msgDiv.className = 'css-146c3p1 r-bcqeeo r-1ttztb7 r-qvutc0 r-37j5jr r-a023e6 r-rjixqe r-16dba41 r-1wbh5a2 r-3o4zer';
    msgDiv.style.color = 'rgb(255,255,255)';
    msgDiv.setAttribute('dir', 'ltr');
    const msgSpan = document.createElement('span');
    msgSpan.className = 'css-1jxf684 r-bcqeeo r-1ttztb7 r-qvutc0 r-poiln3';
    msgSpan.textContent = message;
    toast.style.textAlign = "center";
    msgDiv.appendChild(msgSpan);
    toast.appendChild(msgDiv);
    mid3.appendChild(toast);
    mid2.appendChild(mid3);
    mid1.appendChild(mid2);
    outer.appendChild(mid1);
    document.body.appendChild(outer);
    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => {
            outer.remove();
        }, 200);
    }, 5000);
}


observer.observe(document.body, { childList: true, subtree: true});
