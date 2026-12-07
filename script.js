/**
 * ONLYONE TRAVEL - 前端互動腳本 (JavaScript)
 * 包含：
 * 1. YouTube IFrame API 背景影片自動循環播放
 * 2. 燈箱彈出與互動控制 (離開、全螢幕、暫停/繼續播放)
 * 3. 頁面滾動時替導覽列加上陰影 (導覽列固定在頂端由 CSS 的 position: sticky 負責)
 * 4. 手機版漢堡選單切換 (由 HTML 的 onclick 呼叫 toggleMobileMenu / toggleSubmenu)
 * 【今日修改】第 3、4 項說明改成與實際程式相符
 */

// ========================================================
// 1. YouTube IFrame API 背景影片初始化與無縫循環
// ========================================================
let ytPlayer;

// YouTube API 準備就緒時觸發
window.onYouTubeIframeAPIReady = function () {
  // 【今日新增】已經建立過就不要重複建立（搭配檔案最後的「API 先載入完」檢查，避免兩邊都執行）
  if (ytPlayer) return;
  const heroIframe = document.getElementById('hero-iframe');
  if (heroIframe) {
    ytPlayer = new YT.Player('hero-iframe', {
      events: {
        'onReady': (e) => {
          e.target.mute();
          e.target.playVideo();
        },
        'onStateChange': (e) => {
          // 背景影片播放完畢自動重播循環 (不使用 playlist 參數，徹底告別左右箭頭)
          // 【今日修改】錯字「彻底」改成「徹底」
          if (e.data === YT.PlayerState.ENDED) {
            e.target.playVideo();
          }
        }
      }
    });
  }
};

// ========================================================
// 2. DOM 載入後的互動事件綁定
// ========================================================
document.addEventListener('DOMContentLoaded', () => {
  // DOM 元素選取
  const heroSection = document.getElementById('hero-section');
  const toggleBtn = document.getElementById('video-toggle');
  const modal = document.getElementById('video-modal');

  const modalExitBtn = document.getElementById('modal-exit-btn');
  const modalFullscreenBtn = document.getElementById('modal-fullscreen-btn');
  const modalPlayPauseBtn = document.getElementById('modal-playpause-btn');
  const modalIconPause = document.getElementById('modal-icon-pause');
  const modalIconPlay = document.getElementById('modal-icon-play');
  const youtubeIframe = document.getElementById('youtube-iframe');

  const navbar = document.querySelector('.site-header');
  // 【今日修改】刪除了 mobileToggle、navMenu、navLinks 三個變數：
  // HTML 裡沒有 #mobile-toggle、#nav-menu，而且 '.nav-link a' 的寫法本身也是錯的，
  // 它們只用在下面已刪除的舊版漢堡選單程式，從來沒有作用過

  // 彈出燈箱影片網址 (含自動播放、開啟音訊、開啟 JS API 控制)
  const youtubeVideoUrl = "https://www.youtube.com/embed/ByAmGw--V74?autoplay=1&rel=0&enablejsapi=1";

  let isModalVideoPlaying = true;

  // ------------------------------------------------------
  // A. 燈箱影片控制邏輯
  // ------------------------------------------------------

  // 更新燈箱播放/暫停按鈕圖示
  function updateModalPlayIcon(playing) {
    isModalVideoPlaying = playing;
    if (playing) {
      if (modalIconPause) modalIconPause.style.display = 'block';
      if (modalIconPlay) modalIconPlay.style.display = 'none';
    } else {
      if (modalIconPause) modalIconPause.style.display = 'none';
      if (modalIconPlay) modalIconPlay.style.display = 'block';
    }
  }

  // 開啟燈箱
  function openModal() {
    // 暫停背景影片
    if (ytPlayer && ytPlayer.pauseVideo) {
      ytPlayer.pauseVideo();
    } else {
      const iframe = document.getElementById('hero-iframe');
      if (iframe && iframe.contentWindow) {
        iframe.contentWindow.postMessage('{"event":"command","func":"pauseVideo","args":""}', '*');

      }
    }

    // 開啟燈箱並載入影片
    if (modal && youtubeIframe) {
      youtubeIframe.src = youtubeVideoUrl;
      modal.classList.add('show');
      updateModalPlayIcon(true);
    }
  }

  // 關閉燈箱 (離開)
  function closeModal() {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => { });
    }
    if (modal) modal.classList.remove('show');
    if (youtubeIframe) youtubeIframe.src = ""; // 停止聲音

    // 恢復背景環境影片自動播放
    if (ytPlayer && ytPlayer.playVideo) {
      ytPlayer.playVideo();
    } else {
      const iframe = document.getElementById('hero-iframe');
      if (iframe && iframe.contentWindow) {
        iframe.contentWindow.postMessage('{"event":"command","func":"playVideo","args":""}', '*');
      }
    }
  }

  // ------------------------------------------------------
  // 【今日新增】讓燈箱的 ❚❚ / ▶ 圖示跟影片「真實狀態」同步
  // 原本只在按鈕被點時盲目切換，如果使用者直接點 YouTube 畫面暫停，圖示就會錯。
  // 做法：影片載入後告訴 YouTube「我要聽你的狀態」，之後 YouTube 會用 message 事件回報
  // （1 = 播放中、2 = 暫停、0 = 播完）。
  // ------------------------------------------------------
  if (youtubeIframe) {
    youtubeIframe.addEventListener('load', () => {
      // 關閉燈箱時 src 會被清空，那次的 load 不需要處理
      if (!youtubeIframe.src.includes('youtube.com')) return;
      youtubeIframe.contentWindow.postMessage(
        JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), '*');
    });

    window.addEventListener('message', (e) => {
      // 只處理燈箱那個 iframe 傳來的訊息
      if (e.source !== youtubeIframe.contentWindow) return;
      let data;
      try {
        data = typeof e.data === 'string' ? JSON.parse(e.data) : e.data;
      } catch (err) {
        return; // 不是 JSON 格式的訊息就忽略
      }
      if (!data) return;

      // YouTube 有兩種回報方式，都處理
      let state = null;
      if (data.event === 'onStateChange') {
        state = data.info;
      } else if (data.event === 'infoDelivery' && data.info && typeof data.info.playerState === 'number') {
        state = data.info.playerState;
      }

      if (state === 1) updateModalPlayIcon(true);                  // 播放中 → 顯示 ❚❚
      else if (state === 2 || state === 0) updateModalPlayIcon(false); // 暫停或播完 → 顯示 ▶
    });
  }

  // 點擊中間區塊或中央按鈕：跳入彈出完整影片
  if (heroSection) {
    heroSection.addEventListener('click', openModal);//被點擊 click 就去執行 openmodal
  }
  if (toggleBtn) {
    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      openModal();
    });
  }

  // 1. 離開按鈕
  if (modalExitBtn) {
    modalExitBtn.addEventListener('click', (e) => {
      e.stopPropagation(); //可以防止點擊事件一路往外層父元素傳遞以及 openModal() 在同一次點擊裡被連續觸發兩次。
      closeModal();
    });
  }

  // 2. 全螢幕按鈕
  // 先確認頁面上真的有這顆按鈕,沒有就跳過,避免對 null 綁定事件而報錯
  if (modalFullscreenBtn) {
    // 掛上點擊監聽器:此時只是「登記」,裡面的程式要等使用者點擊才會執行
    modalFullscreenBtn.addEventListener('click', (e) => {
      // 阻止點擊事件往外層傳遞,避免外層彈窗以為點了背景而被關閉
      e.stopPropagation();

      // document.fullscreenElement 由瀏覽器維護:null 代表目前沒有任何元素在全螢幕
      if (!document.fullscreenElement) {
        // 【進入全螢幕】對整個網頁(<html>)請求全螢幕,效果等同按 F11
        const root = document.documentElement;
        if (root.requestFullscreen) {
          // 標準寫法:瀏覽器支援就用這個(沒加括號是檢查,加了括號才是執行)
          root.requestFullscreen();
        } else if (root.webkitRequestFullscreen) {
          // 備用方案:舊版 Safari 使用帶 webkit 前綴的版本
          root.webkitRequestFullscreen();
        }
      } else {
        // 【離開全螢幕】目前已經是全螢幕,所以再按一次就退出,形成切換開關
        if (document.exitFullscreen) {
          document.exitFullscreen();
        }
      }
    });
  }

  // 3. 暫停 / 繼續播放按鈕
  if (modalPlayPauseBtn) {
    modalPlayPauseBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      isModalVideoPlaying = !isModalVideoPlaying;
      const cmd = isModalVideoPlaying ? 'playVideo' : 'pauseVideo';
      if (youtubeIframe && youtubeIframe.contentWindow) {
        youtubeIframe.contentWindow.postMessage(JSON.stringify({
          event: 'command',//告訴 YouTube 播放器：這是一個「下指令」的訊息，不是別的事件。
          func: cmd,// 要呼叫播放器的哪個函式：playVideo（播放）或 pauseVideo（暫停）
          args: '' // 傳給該函式的參數。播放和暫停不需要參數，所以是空的。
        }), '*');
      }
      updateModalPlayIcon(isModalVideoPlaying);
    });
  }

  // 點擊燈箱外部灰色遮罩關閉
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }

  // 鍵盤 Esc 快捷鍵 (支援關閉影片燈箱或收起搜尋列)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      // 1. 若影片燈箱開啟則關閉燈箱
      if (modal && modal.classList.contains('show')) {
        closeModal();
      }
      // 2. 若搜尋列開啟則收起搜尋列 (依據指南新增)
      const header = document.getElementById('mainHeader') || document.querySelector('.site-header');
      if (header && header.classList.contains('search-active')) {
        toggleSearch();
      }
    }
  });

  // ------------------------------------------------------
  // B. 導覽列滾動與手機版選單
  // ------------------------------------------------------

  // 頁面滾動效果
  window.addEventListener('scroll', () => {
    if (navbar) {
      // 【今日修改】捲動門檻由 60 改為 107：捲過 Logo 區 (107px)、導覽列真正固定後，才顯示陰影
      if (window.scrollY > 107) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    }
  });

  // 【今日修改】刪除舊版漢堡選單程式（它找的 #mobile-toggle、#nav-menu 不存在，從來沒執行過）。
  // 改成下面兩段：點選單連結後自動收起、視窗變寬時自動收起。

  // 【今日新增】點了「沒有子選單的連結」或「子選單裡的連結」後，自動收起手機選單
  // （有子選單的項目，例如 FAQs，點文字不收起，因為使用者可能還要選子項目）
  document.querySelectorAll('.mobile-menu-item:not(.has-children) > .menu-link, .mobile-submenu a')
    .forEach(link => {
      link.addEventListener('click', closeMobileMenu);
    });

  // 【今日新增】視窗拉寬超過 800px（切回桌機版）時，把手機選單收起來，避免縮小回來時選單還開著
  window.addEventListener('resize', () => {
    if (window.innerWidth > 800) closeMobileMenu();
  });

  // ------------------------------------------------------
  // C. 搜尋列送出事件監聽 (依據指南新增)
  // ------------------------------------------------------
  const searchInput = document.querySelector('.search-input');
  const searchSubmitBtn = document.querySelector('.search-submit-btn');

  function handleSearchSubmit() {
    if (!searchInput) return;
    const query = searchInput.value.trim();

    if (!query) {
      // 清空可能輸入的純空白字元，並觸發瀏覽器原生「請填寫這個欄位。」警示框
      searchInput.value = '';
      searchInput.reportValidity();
      return;
    }

    alert(`您正在搜尋：${query}`);
  }
  // 1. 按下 Enter 鍵送出搜尋
  // 【今日修改】刪除重複的註解（原本「按下 Enter 鍵送出搜尋」寫了兩次）
  if (searchInput) {
    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleSearchSubmit();
      }
    });
  }

  // 2. 點擊右側放大鏡按鈕送出搜尋（留在 DOMContentLoaded 內部，取代舊程式碼）
  if (searchSubmitBtn) {
    searchSubmitBtn.addEventListener('click', (e) => {
      e.preventDefault();
      handleSearchSubmit();
    });
  }
});

// ========================================================
// 3. 導覽列與搜尋列上下滑動轉場特效 (依據指南新增)
// ========================================================

/**
 * 切換搜尋列的展開與收起狀態
 * - 展開時：在 Header 加上 .search-active 類別，僅導覽選單列向下滑出、搜尋列從上方滑入此行，上方 Logo 保持原位不動
 * - 收起時：移除 .search-active 類別，搜尋列向上收起、導覽選單列滑回定位，並清空輸入框文字
 */
function toggleSearch() {
  const header = document.getElementById('mainHeader') || document.querySelector('.site-header');
  if (!header) return;

  const navList = header.querySelector('.nav-list');
  const searchSlide = header.querySelector('.search-slide-down');
  if (navList && searchSlide) {
    const exactWidth = navList.getBoundingClientRect().width;//取得導覽列的寬度
    searchSlide.style.maxWidth = `${exactWidth}px`; //給搜尋列設定寬度
  }
  // 切換 search-active 樣式類別以觸發 CSS 上下滑動轉場動畫
  header.classList.toggle('search-active');

  const searchInput = header.querySelector('.search-input');

  if (header.classList.contains('search-active')) {
    // 展開狀態：待動畫接近定位時 (300ms)，自動將游標聚焦在搜尋輸入框
    setTimeout(() => {
      if (searchInput) {
        searchInput.focus();
      }
    }, 300);
  } else {
    // 收起狀態：清空輸入框文字並移除游標焦點
    setTimeout(() => {
      if (searchInput) {
        searchInput.value = '';
        searchInput.blur();
      }
    }, 300);
  }
}

function toggleMobileMenu() {
  const drawer = document.getElementById('mobileDrawer');
  const btn = document.getElementById('mobileMenuBtn');
  if (drawer) {
    drawer.classList.toggle('open');
  }
  if (btn) {
    btn.classList.toggle('active');
  }
}

// 【今日新增】收起手機選單（供「點連結後收起」與「視窗變寬」使用）
function closeMobileMenu() {
  const drawer = document.getElementById('mobileDrawer');
  const btn = document.getElementById('mobileMenuBtn');
  if (drawer) drawer.classList.remove('open');
  if (btn) btn.classList.remove('active');
}

// 點擊箭頭展開或收合對應的子選單
function toggleSubmenu(btn) {
  const parentItem = btn.closest('.mobile-menu-item');
  if (parentItem) {
    parentItem.classList.toggle('open');
  }
}

// 確保全域可用 (供 HTML 標籤直接呼叫)
window.toggleSearch = toggleSearch;
window.toggleMobileMenu = toggleMobileMenu;
window.toggleSubmenu = toggleSubmenu;

// 【今日新增】如果 YouTube API 在這支腳本載入「之前」就已經準備好，
// 它當時找不到 onYouTubeIframeAPIReady，所以這裡補呼叫一次（函式內有防重複保護）
if (window.YT && window.YT.Player) {
  window.onYouTubeIframeAPIReady();
}
