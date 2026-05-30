//Declaring browser as var for chrome compatibility
var browser = browser || chrome

//WeakSet to store references to tweets that have been processed already.
//Search complexity is O(1) and is garbage collected, so will suffice to keep track of tweets. 
const twtSet = new WeakSet();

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



  function createHandleShareClick (link) {
    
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
             

    function handleClick(link) {
      // update the clipboard after Twitter's copy fires
      setTimeout(async function hookToClipboard() {
        writeToClipboard(link)
      }, 1);
    }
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


observer.observe(document.body, { childList: true, subtree: true});
