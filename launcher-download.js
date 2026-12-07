(() => {
  const releasesUrl = 'https://github.com/FirstRateRoleplay/Official-Windows-Launcher/releases';
  const apiUrl = 'https://api.github.com/repos/FirstRateRoleplay/Official-Windows-Launcher/releases?per_page=100';
  const status = document.getElementById('release-status');
  const button = document.getElementById('download-button');
  const meta = document.getElementById('release-meta');
  const releaseLink = document.getElementById('release-link');

  function installerFor(release) {
    return (Array.isArray(release.assets) ? release.assets : []).find((asset) => {
      if (asset.state !== 'uploaded' || !/^First-Rate-Roleplay-Launcher-Setup-.*\.exe$/i.test(asset.name)) return false;
      try {
        const url = new URL(asset.browser_download_url);
        return url.protocol === 'https:' && url.hostname === 'github.com' &&
          url.pathname.startsWith('/FirstRateRoleplay/Official-Windows-Launcher/releases/download/');
      } catch {
        return false;
      }
    });
  }

  fetch(apiUrl, { headers: { Accept: 'application/vnd.github+json' } })
    .then((response) => {
      if (!response.ok) throw new Error('Release information unavailable');
      return response.json();
    })
    .then((releases) => {
      if (!Array.isArray(releases)) throw new Error('Unexpected release information');
      const candidates = releases.filter((release) => !release.draft && release.published_at && installerFor(release));
      candidates.sort((a, b) => Date.parse(b.published_at) - Date.parse(a.published_at));
      const release = candidates[0];
      if (!release) throw new Error('No installer found');
      const asset = installerFor(release);
      button.href = asset.browser_download_url;
      button.textContent = 'Download Windows installer';
      status.textContent = release.prerelease ? 'Latest release: prerelease' : 'Latest release';
      const size = Number.isFinite(asset.size) ? ` · ${(asset.size / 1048576).toFixed(1)} MB` : '';
      meta.textContent = `${release.tag_name}${size} · ${asset.name}`;
      releaseLink.href = releasesUrl;
    })
    .catch(() => {
      status.textContent = 'The latest installer could not be loaded. Choose a release on GitHub.';
    });
})();
