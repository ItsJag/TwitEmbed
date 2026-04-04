//Declaring browser as var for chrome compatibility
var browser = browser || chrome


//Every time a change happens on screen, this runs.
const observer = new MutationObserver((mutations) => {

  mutations.forEach(mut => {
    mut.addedNodes.forEach(nod => {
      //If node is element, i.e. <a> <p> <div>.
      if (nod.nodeType == 1) {
        //With the way twitter loads, in my testing, the articles are never included as *the* addedNodes, just their parents, you have to search through their children instead.
        //This is still more efficient than the previous implementation, however.
        const tweets = nod.querySelectorAll('article[data-testid="tweet"]');
        tweets.forEach( twt => {
          if (!twt.dataset.listened) {
            twt.dataset.listened = true;
            //Tweets all contain at least one of these, and luckily, QT do not. This may select media, but "/photo" can be trimmed off later if needed.
            const twtURL = twt.querySelector('a[href*="status"]').href;
            const ShareBtn = twt.querySelector('[aria-label="Share post"]');
            
            ShareBtn.addEventListener('click', () => createHandleShareClick(twtURL));
          }        
        });
      }
    });
  });

  if (document.URL.includes("/video/") || document.URL.includes("/photo/") && document.querySelector('div[class="css-175oi2r r-1kihuf0 r-13qz1uu"]') != null && !document.querySelector('div[class="css-175oi2r r-1kihuf0 r-13qz1uu"]').listened){
    twtURL = document.URL.split(/\/photo\/|\/video\//)[0];
    //Would love a less messy way of selecting share buttons when media is fullscreen
    const mediaBar = document.querySelector('div[class="css-175oi2r r-1kihuf0 r-13qz1uu"]');
    mediaBar.listened = true;
    const ShareBtn = mediaBar.querySelector('button[aria-label="Share post"]');
    ShareBtn.addEventListener('click', () => createHandleShareClick(twtURL));
  }

});


observer.observe(document.body, { childList: true, subtree: true});
// observer.observe(document.querySelector('div[aria-label="Timeline: Your Home Timeline"]'), { childList: true, subtree: true});


  function createHandleShareClick (link) {
    
    // handle after the menu triggers
    //Likely needs to be replaced, waiting a few ms instead of waiting for associated event may be inefficient despite this is only called when clicking
    setTimeout(() => {
      //Find cleaner way of selecting these if possible
      const menuItem = document.querySelector('.r-1q9bdsx > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(1)');
      const menuText = menuItem.querySelector('div:nth-child(2) > div:nth-child(1) > span:nth-child(1)');
      menuText.textContent = 'Copy Embed';
      menuItem.addEventListener('click', () => handleClick(link), false);
    },50);
        
       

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
    var embedDomain = stored_embed.embedLink || "vxtwitter" 
    const link = text.match(/^http.*\/\d+/)[0]

    if (!link) {
      return link
    }
    //URLs appended with 'photo' dont show all photos in tweet when embedding, this line prunes them.
    const trimLink = link.split('/photo')[0]
    const splitLink = trimLink.split('x.com')
    return `${splitLink[0]}${embedDomain}.com${splitLink[1]}`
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
  

