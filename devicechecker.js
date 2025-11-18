if (/Mobi|Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)) {
  alert("This site is only available on desktop devices.");
  window.location.href = "mobile-not-supported.html";
}