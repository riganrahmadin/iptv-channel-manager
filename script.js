class IPTVManager {
    constructor() {
        this.channels = [];
        this.filteredChannels = [];
        this.favorites = JSON.parse(localStorage.getItem('iptv-favorites') || '[]');
        this.currentPlayer = null;
        
        this.initializeElements();
        this.bindEvents();
        this.updateStats();
    }

    initializeElements() {
        // Upload elements
        this.uploadArea = document.getElementById('uploadArea');
        this.fileInput = document.getElementById('fileInput');
        this.browseBtn = document.getElementById('browseBtn');
        this.urlInput = document.getElementById('urlInput');
        this.loadUrlBtn = document.getElementById('loadUrlBtn');
        this.uploadProgress = document.getElementById('uploadProgress');
        this.progressFill = document.getElementById('progressFill');
        this.progressText = document.getElementById('progressText');
        
        // Control elements
        this.controlsSection = document.getElementById('controlsSection');
        this.searchInput = document.getElementById('searchInput');
        this.categoryFilter = document.getElementById('categoryFilter');
        this.sortFilter = document.getElementById('sortFilter');
        
        // Channel elements
        this.channelsSection = document.getElementById('channelsSection');
        this.channelsGrid = document.getElementById('channelsGrid');
        this.emptyState = document.getElementById('emptyState');
        
        // Stats elements
        this.totalChannels = document.getElementById('totalChannels');
        this.favoriteChannels = document.getElementById('favoriteChannels');
        this.filteredChannelsCount = document.getElementById('filteredChannels');
        
        // Modal elements
        this.playerModal = document.getElementById('playerModal');
        this.videoPlayer = document.getElementById('videoPlayer');
        this.playerTitle = document.getElementById('playerTitle');
        this.closePlayer = document.getElementById('closePlayer');
        
        // Loading overlay
        this.loadingOverlay = document.getElementById('loadingOverlay');
        
        // Toast container
        this.toastContainer = document.getElementById('toastContainer');
    }

    bindEvents() {
        // Upload events
        this.browseBtn.addEventListener('click', () => this.fileInput.click());
        this.uploadArea.addEventListener('click', (e) => {
            // Don't trigger file input if clicking on URL input area
            if (!e.target.closest('.url-input-section')) {
                this.fileInput.click();
            }
        });
        this.fileInput.addEventListener('change', (e) => this.handleFileSelect(e));
        
        // URL events
        this.loadUrlBtn.addEventListener('click', () => this.handleUrlLoad());
        this.urlInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.handleUrlLoad();
            }
        });
        
        // Drag and drop events
        this.uploadArea.addEventListener('dragover', (e) => this.handleDragOver(e));
        this.uploadArea.addEventListener('dragleave', (e) => this.handleDragLeave(e));
        this.uploadArea.addEventListener('drop', (e) => this.handleDrop(e));
        
        // Search and filter events
        this.searchInput.addEventListener('input', () => this.filterChannels());
        this.categoryFilter.addEventListener('change', () => this.filterChannels());
        this.sortFilter.addEventListener('change', () => this.sortAndDisplayChannels());
        
        // Modal events
        this.closePlayer.addEventListener('click', () => this.closeVideoPlayer());
        this.playerModal.addEventListener('click', (e) => {
            if (e.target === this.playerModal) this.closeVideoPlayer();
        });
        
        // Keyboard events
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') this.closeVideoPlayer();
        });
    }

    handleDragOver(e) {
        e.preventDefault();
        this.uploadArea.classList.add('dragover');
    }

    handleDragLeave(e) {
        e.preventDefault();
        this.uploadArea.classList.remove('dragover');
    }

    handleDrop(e) {
        e.preventDefault();
        this.uploadArea.classList.remove('dragover');
        
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            this.processFile(files[0]);
        }
    }

    handleFileSelect(e) {
        const file = e.target.files[0];
        if (file) {
            this.processFile(file);
        }
    }

    async handleUrlLoad() {
        const url = this.urlInput.value.trim();
        
        if (!url) {
            this.showToast('Masukkan URL file M3U/M3U8', 'warning');
            this.urlInput.focus();
            return;
        }
        
        if (!this.isValidUrl(url)) {
            this.showToast('URL tidak valid. Pastikan URL berformat M3U/M3U8', 'error');
            return;
        }
        
        this.loadUrlBtn.disabled = true;
        this.loadUrlBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Loading...';
        
        try {
            await this.processUrl(url);
        } catch (error) {
            console.error('Error loading URL:', error);
            this.showToast('Gagal memuat URL. Periksa koneksi dan URL', 'error');
        } finally {
            this.loadUrlBtn.disabled = false;
            this.loadUrlBtn.innerHTML = '<i class="fas fa-download"></i> Load URL';
        }
    }

    isValidUrl(url) {
        try {
            const urlObj = new URL(url);
            const pathname = urlObj.pathname.toLowerCase();
            return pathname.endsWith('.m3u') || pathname.endsWith('.m3u8') || 
                   url.toLowerCase().includes('m3u') || url.toLowerCase().includes('playlist');
        } catch {
            return false;
        }
    }

    async processUrl(url) {
        this.showLoadingOverlay(true);
        this.showUploadProgress(true);
        
        try {
            // Simulate progress for URL loading
            this.updateProgress(20);
            
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Accept': 'application/vnd.apple.mpegurl, application/x-mpegURL, text/plain, */*'
                }
            });
            
            this.updateProgress(50);
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            const content = await response.text();
            this.updateProgress(80);
            
            const channels = this.parseM3U(content);
            this.updateProgress(100);
            
            if (channels.length === 0) {
                this.showToast('Tidak ada channel ditemukan dalam URL', 'warning');
                return;
            }
            
            this.channels = channels;
            this.filteredChannels = [...channels];
            this.populateCategories();
            this.displayChannels();
            this.updateStats();
            this.showControls(true);
            
            // Clear URL input after successful load
            this.urlInput.value = '';
            
            this.showToast(`Berhasil memuat ${channels.length} channel dari URL`, 'success');
            
        } finally {
            this.showLoadingOverlay(false);
            this.showUploadProgress(false);
        }
    }

    async processFile(file) {
        if (!this.isValidFile(file)) {
            this.showToast('File harus berformat M3U atau M3U8', 'error');
            return;
        }

        this.showLoadingOverlay(true);
        this.showUploadProgress(true);
        
        try {
            const content = await this.readFile(file);
            await this.simulateProgress();
            
            const channels = this.parseM3U(content);
            
            if (channels.length === 0) {
                this.showToast('Tidak ada channel ditemukan dalam file', 'warning');
                return;
            }
            
            this.channels = channels;
            this.filteredChannels = [...channels];
            this.populateCategories();
            this.displayChannels();
            this.updateStats();
            this.showControls(true);
            
            this.showToast(`Berhasil memuat ${channels.length} channel`, 'success');
            
        } catch (error) {
            console.error('Error processing file:', error);
            this.showToast('Gagal memproses file. Pastikan format file benar.', 'error');
        } finally {
            this.showLoadingOverlay(false);
            this.showUploadProgress(false);
        }
    }

    isValidFile(file) {
        const validExtensions = ['.m3u', '.m3u8'];
        const fileName = file.name.toLowerCase();
        return validExtensions.some(ext => fileName.endsWith(ext));
    }

    readFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.onerror = (e) => reject(e);
            reader.readAsText(file);
        });
    }

    async simulateProgress() {
        for (let i = 0; i <= 100; i += 10) {
            this.updateProgress(i);
            await new Promise(resolve => setTimeout(resolve, 100));
        }
    }

    updateProgress(percent) {
        this.progressFill.style.width = `${percent}%`;
        this.progressText.textContent = `${percent}%`;
    }

    parseM3U(content) {
        const lines = content.split('\n').map(line => line.trim()).filter(line => line);
        const channels = [];
        
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i];
            
            if (line.startsWith('#EXTINF:')) {
                const nextLine = lines[i + 1];
                if (nextLine && !nextLine.startsWith('#')) {
                    const channel = this.parseExtinf(line, nextLine);
                    if (channel) {
                        channels.push(channel);
                    }
                }
            }
        }
        
        return channels;
    }

    parseExtinf(extinf, url) {
        try {
            // Parse EXTINF line: #EXTINF:duration,title
            const match = extinf.match(/#EXTINF:([^,]*),(.*)/);
            if (!match) return null;
            
            const title = match[2].trim();
            if (!title) return null;
            
            // Extract additional info from title
            let name = title;
            let category = 'Uncategorized';
            let logo = '';
            
            // Try to extract category from group-title
            const groupMatch = extinf.match(/group-title="([^"]*)"/i);
            if (groupMatch) {
                category = groupMatch[1].trim() || 'Uncategorized';
            }
            
            // Try to extract logo
            const logoMatch = extinf.match(/tvg-logo="([^"]*)"/i);
            if (logoMatch) {
                logo = logoMatch[1].trim();
            }
            
            // Clean up name (remove category prefix if present)
            name = name.replace(/^[^\|]*\|\s*/, '').trim();
            
            return {
                id: this.generateId(),
                name: name || 'Unknown Channel',
                category: category,
                url: url.trim(),
                logo: logo,
                isFavorite: this.favorites.includes(url.trim())
            };
        } catch (error) {
            console.error('Error parsing EXTINF:', error);
            return null;
        }
    }

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    populateCategories() {
        const categories = [...new Set(this.channels.map(ch => ch.category))].sort();
        
        this.categoryFilter.innerHTML = '<option value="">Semua Kategori</option>';
        categories.forEach(category => {
            const option = document.createElement('option');
            option.value = category;
            option.textContent = category;
            this.categoryFilter.appendChild(option);
        });
    }

    filterChannels() {
        const searchTerm = this.searchInput.value.toLowerCase();
        const selectedCategory = this.categoryFilter.value;
        
        this.filteredChannels = this.channels.filter(channel => {
            const matchesSearch = channel.name.toLowerCase().includes(searchTerm);
            const matchesCategory = !selectedCategory || channel.category === selectedCategory;
            return matchesSearch && matchesCategory;
        });
        
        this.sortAndDisplayChannels();
        this.updateStats();
    }

    sortAndDisplayChannels() {
        const sortBy = this.sortFilter.value;
        
        this.filteredChannels.sort((a, b) => {
            switch (sortBy) {
                case 'name':
                    return a.name.localeCompare(b.name);
                case 'category':
                    return a.category.localeCompare(b.category) || a.name.localeCompare(b.name);
                case 'favorites':
                    if (a.isFavorite && !b.isFavorite) return -1;
                    if (!a.isFavorite && b.isFavorite) return 1;
                    return a.name.localeCompare(b.name);
                default:
                    return 0;
            }
        });
        
        this.displayChannels();
    }

    displayChannels() {
        this.channelsGrid.innerHTML = '';
        
        if (this.filteredChannels.length === 0) {
            this.emptyState.style.display = 'block';
            return;
        }
        
        this.emptyState.style.display = 'none';
        
        this.filteredChannels.forEach(channel => {
            const channelCard = this.createChannelCard(channel);
            this.channelsGrid.appendChild(channelCard);
        });
        
        // Add fade-in animation
        this.channelsGrid.classList.add('fade-in');
    }

    createChannelCard(channel) {
        const card = document.createElement('div');
        card.className = `channel-card ${channel.isFavorite ? 'favorite' : ''}`;
        
        const logoElement = channel.logo ? 
            `<img src="${channel.logo}" alt="${channel.name}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex'">` +
            `<div class="channel-logo" style="display:none">${channel.name.charAt(0).toUpperCase()}</div>` :
            `<div class="channel-logo">${channel.name.charAt(0).toUpperCase()}</div>`;
        
        card.innerHTML = `
            <div class="channel-header">
                ${logoElement}
                <div class="channel-info">
                    <h3 title="${channel.name}">${this.truncateText(channel.name, 30)}</h3>
                    <span class="channel-category">${channel.category}</span>
                </div>
            </div>
            <div class="channel-actions">
                <button class="action-btn play-btn" onclick="iptvManager.playChannel('${channel.id}')">
                    <i class="fas fa-play"></i> Play
                </button>
                <button class="action-btn favorite-btn ${channel.isFavorite ? 'active' : ''}" 
                        onclick="iptvManager.toggleFavorite('${channel.id}')">
                    <i class="fas fa-heart"></i> ${channel.isFavorite ? 'Favorit' : 'Favorit'}
                </button>
                <button class="action-btn delete-btn" onclick="iptvManager.deleteChannel('${channel.id}')">
                    <i class="fas fa-trash"></i> Hapus
                </button>
            </div>
        `;
        
        return card;
    }

    truncateText(text, maxLength) {
        return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
    }

    playChannel(channelId) {
        const channel = this.channels.find(ch => ch.id === channelId);
        if (!channel) return;
        
        console.log('Playing channel:', channel.name, 'URL:', channel.url);
        
        this.playerTitle.textContent = channel.name;
        
        // Clear previous event listeners to avoid multiple triggers
        this.videoPlayer.onerror = null;
        this.videoPlayer.onloadstart = null;
        this.videoPlayer.oncanplay = null;
        this.videoPlayer.onloadeddata = null;
        this.videoPlayer.onloadedmetadata = null;
        this.videoPlayer.onabort = null;
        this.videoPlayer.onstalled = null;
        
        // Clear previous source
        this.videoPlayer.src = '';
        this.videoPlayer.load();
        
        // Set new source with CORS proxy if needed
        let videoUrl = channel.url;
        
        // Define CORS proxies for fallback
        const corsProxies = [
            'https://cors-anywhere.herokuapp.com/',
            'https://api.allorigins.win/raw?url=',
            'https://corsproxy.io/?'
        ];
        
        // Check if it's an M3U8 stream and use HLS.js if supported
        if (channel.url.includes('.m3u8') && typeof Hls !== 'undefined') {
            if (Hls.isSupported()) {
                console.log('Using HLS.js for M3U8 stream');
                this.showToast('Menggunakan HLS.js untuk stream M3U8...', 'info');
                
                // Destroy existing HLS instance if any
                if (this.hls) {
                    this.hls.destroy();
                }
                
                this.hls = new Hls({
                    enableWorker: true,
                    lowLatencyMode: true,
                    backBufferLength: 90
                });
                
                // Try original URL first
                let hlsUrl = channel.url;
                let proxyAttempt = -1; // -1 means original URL, 0+ means proxy index
                
                const tryHlsLoad = (url) => {
                    console.log('Trying HLS URL:', url);
                    this.hls.loadSource(url);
                    this.hls.attachMedia(this.videoPlayer);
                };
                
                this.hls.on(Hls.Events.MANIFEST_PARSED, () => {
                    console.log('HLS manifest parsed successfully');
                    this.showToast(`Stream M3U8 siap diputar: ${channel.name}`, 'success');
                });
                
                this.hls.on(Hls.Events.ERROR, (event, data) => {
                    console.error('HLS error:', data);
                    if (data.fatal) {
                        switch (data.type) {
                            case Hls.ErrorTypes.NETWORK_ERROR:
                                // Try CORS proxy if original URL failed
                                if (proxyAttempt < corsProxies.length - 1) {
                                    proxyAttempt++;
                                    const proxyUrl = corsProxies[proxyAttempt] + encodeURIComponent(channel.url);
                                    console.log(`HLS Network error, trying CORS proxy (${proxyAttempt + 1}/${corsProxies.length}):`, proxyUrl);
                                    this.showToast(`Mencoba CORS proxy untuk HLS (${proxyAttempt + 1}/${corsProxies.length})...`, 'info');
                                    
                                    // Destroy and recreate HLS instance
                                    this.hls.destroy();
                                    this.hls = new Hls({
                                        enableWorker: true,
                                        lowLatencyMode: true,
                                        backBufferLength: 90
                                    });
                                    
                                    // Re-attach event listeners
                                    this.hls.on(Hls.Events.MANIFEST_PARSED, () => {
                                        console.log('HLS manifest parsed successfully with proxy');
                                        this.showToast(`Stream M3U8 siap diputar: ${channel.name}`, 'success');
                                    });
                                    
                                    this.hls.on(Hls.Events.ERROR, arguments.callee); // Re-attach this error handler
                                    
                                    tryHlsLoad(proxyUrl);
                                } else {
                                    console.log('All HLS proxies failed');
                                    this.showToast('Semua proxy HLS gagal. Coba buka di VLC.', 'error');
                                    this.addVLCOption(channel);
                                }
                                break;
                            case Hls.ErrorTypes.MEDIA_ERROR:
                                console.log('Media error, trying to recover...');
                                this.hls.recoverMediaError();
                                break;
                            default:
                                console.log('Fatal HLS error, cannot recover');
                                this.showToast('Error fatal pada stream HLS. Coba buka di VLC.', 'error');
                                this.addVLCOption(channel);
                                break;
                        }
                    }
                });
                
                // Start with original URL
                tryHlsLoad(hlsUrl);
                
            } else if (this.videoPlayer.canPlayType('application/vnd.apple.mpegurl')) {
                // Native HLS support (Safari) - try with CORS proxy if needed
                console.log('Using native HLS support');
                if (this.needsCorsProxy(channel.url)) {
                    videoUrl = corsProxies[0] + encodeURIComponent(channel.url);
                    console.log('Using CORS proxy for native HLS:', videoUrl);
                    this.showToast('Menggunakan CORS proxy untuk HLS native...', 'info');
                } else {
                    videoUrl = channel.url;
                }
                this.videoPlayer.src = videoUrl;
            } else {
                console.log('HLS not supported, falling back to regular video');
                if (this.needsCorsProxy(channel.url)) {
                    videoUrl = corsProxies[0] + encodeURIComponent(channel.url);
                    console.log('Using CORS proxy for fallback video:', videoUrl);
                    this.showToast('Menggunakan CORS proxy untuk video fallback...', 'info');
                } else {
                    videoUrl = channel.url;
                }
                this.videoPlayer.src = videoUrl;
            }
        } else {
            // Regular video file - apply CORS proxy if needed
            if (this.needsCorsProxy(channel.url)) {
                videoUrl = corsProxies[0] + encodeURIComponent(channel.url);
                console.log('Using CORS proxy for regular video:', videoUrl);
                this.showToast('Menggunakan CORS proxy untuk video...', 'info');
            }
            this.videoPlayer.src = videoUrl;
        }
        
        // Add comprehensive event listeners for debugging
        let hasShownError = false;
        
        this.videoPlayer.onerror = (e) => {
            console.error('Video error:', e, 'Error code:', this.videoPlayer.error?.code, 'Error message:', this.videoPlayer.error?.message);
            
            if (!hasShownError) {
                hasShownError = true;
                let errorMsg = 'Stream tidak dapat diputar di browser';
                if (this.videoPlayer.error) {
                    switch(this.videoPlayer.error.code) {
                        case 1: errorMsg += ' (MEDIA_ERR_ABORTED)'; break;
                        case 2: errorMsg += ' (MEDIA_ERR_NETWORK)'; break;
                        case 3: errorMsg += ' (MEDIA_ERR_DECODE)'; break;
                        case 4: errorMsg += ' (MEDIA_ERR_SRC_NOT_SUPPORTED)'; break;
                    }
                }
                
                this.showToast(errorMsg + '. Coba buka di VLC.', 'warning');
                this.addVLCOption(channel);
            }
        };
        
        this.videoPlayer.onloadstart = () => {
            console.log('Video load started for:', channel.name);
            this.showToast('Memuat stream...', 'info');
        };
        
        this.videoPlayer.onloadedmetadata = () => {
            console.log('Video metadata loaded for:', channel.name);
        };
        
        this.videoPlayer.oncanplay = () => {
            console.log('Video can play:', channel.name);
            this.showToast(`Berhasil memuat: ${channel.name}`, 'success');
        };
        
        this.videoPlayer.onabort = () => {
            console.log('Video loading aborted for:', channel.name);
        };
        
        this.videoPlayer.onstalled = () => {
            console.log('Video stalled for:', channel.name);
            this.showToast('Stream terputus, mencoba kembali...', 'warning');
        };
        
        // Try to load the video
        this.videoPlayer.load();
        
        this.playerModal.style.display = 'flex';
        
        // Add fade-in animation
        this.playerModal.classList.add('fade-in');
        
        this.showToast(`Memutar: ${channel.name}`, 'success');
    }

    needsCorsProxy(url) {
        try {
            const urlObj = new URL(url);
            const currentHost = window.location.hostname;
            
            // If it's localhost or same origin, no proxy needed
            if (urlObj.hostname === currentHost || 
                urlObj.hostname === 'localhost' || 
                urlObj.hostname === '127.0.0.1') {
                return false;
            }
            
            // If it's HTTP and we're on HTTPS, might need proxy
            if (urlObj.protocol === 'http:' && window.location.protocol === 'https:') {
                return true;
            }
            
            // For external domains, assume CORS proxy is needed
            return true;
        } catch (e) {
            console.error('Error parsing URL:', e);
            return false;
        }
    }

    closeVideoPlayer() {
        this.playerModal.style.display = 'none';
        this.videoPlayer.pause();
        this.videoPlayer.src = '';
        
        // Destroy HLS instance if exists
        if (this.hls) {
            this.hls.destroy();
            this.hls = null;
        }
        
        // Clear all event listeners
        this.videoPlayer.onerror = null;
        this.videoPlayer.onloadstart = null;
        this.videoPlayer.oncanplay = null;
        this.videoPlayer.onloadeddata = null;
        this.videoPlayer.onloadedmetadata = null;
        this.videoPlayer.onabort = null;
        this.videoPlayer.onstalled = null;
        
        this.videoPlayer.load();
        this.playerModal.classList.remove('fade-in');
        
        // Remove VLC option if exists
        const vlcOption = document.querySelector('.vlc-option');
        if (vlcOption) {
            vlcOption.remove();
        }
    }

    addVLCOption(channel) {
        // Remove existing VLC option
        const existingOption = document.querySelector('.vlc-option');
        if (existingOption) {
            existingOption.remove();
        }
        
        // Create VLC option
        const vlcOption = document.createElement('div');
        vlcOption.className = 'vlc-option';
        vlcOption.innerHTML = `
            <div class="vlc-info">
                <i class="fas fa-exclamation-triangle"></i>
                <p>Stream tidak dapat diputar di browser. Gunakan VLC Media Player untuk hasil terbaik.</p>
                <div class="vlc-buttons">
                    <button class="vlc-btn copy-url" data-url="${channel.url}">
                        <i class="fas fa-copy"></i> Copy URL
                    </button>
                    <button class="vlc-btn open-vlc" data-url="${channel.url}">
                        <i class="fas fa-external-link-alt"></i> Buka di VLC
                    </button>
                </div>
            </div>
        `;
        
        // Add to modal body
        const modalBody = this.playerModal.querySelector('.modal-body');
        modalBody.appendChild(vlcOption);
        
        // Add event listeners
        vlcOption.querySelector('.copy-url').addEventListener('click', () => {
            navigator.clipboard.writeText(channel.url).then(() => {
                this.showToast('URL berhasil disalin ke clipboard', 'success');
            }).catch(() => {
                this.showToast('Gagal menyalin URL', 'error');
            });
        });
        
        vlcOption.querySelector('.open-vlc').addEventListener('click', () => {
            // Try to open in VLC using vlc:// protocol
            const vlcUrl = `vlc://${channel.url}`;
            window.open(vlcUrl, '_blank');
            this.showToast('Mencoba membuka di VLC...', 'info');
        });
    }

    toggleFavorite(channelId) {
        const channel = this.channels.find(ch => ch.id === channelId);
        if (!channel) return;
        
        channel.isFavorite = !channel.isFavorite;
        
        if (channel.isFavorite) {
            if (!this.favorites.includes(channel.url)) {
                this.favorites.push(channel.url);
            }
            this.showToast(`${channel.name} ditambahkan ke favorit`, 'success');
        } else {
            this.favorites = this.favorites.filter(url => url !== channel.url);
            this.showToast(`${channel.name} dihapus dari favorit`, 'success');
        }
        
        localStorage.setItem('iptv-favorites', JSON.stringify(this.favorites));
        this.updateStats();
        this.displayChannels();
    }

    deleteChannel(channelId) {
        const channel = this.channels.find(ch => ch.id === channelId);
        if (!channel) return;
        
        if (confirm(`Apakah Anda yakin ingin menghapus channel "${channel.name}"?`)) {
            this.channels = this.channels.filter(ch => ch.id !== channelId);
            this.filterChannels();
            this.populateCategories();
            this.updateStats();
            
            this.showToast(`Channel "${channel.name}" telah dihapus`, 'success');
        }
    }

    updateStats() {
        const totalCount = this.channels.length;
        const favoriteCount = this.channels.filter(ch => ch.isFavorite).length;
        const filteredCount = this.filteredChannels.length;
        
        this.totalChannels.textContent = totalCount;
        this.favoriteChannels.textContent = favoriteCount;
        this.filteredChannelsCount.textContent = filteredCount;
        
        // Add pulse animation to stats
        [this.totalChannels, this.favoriteChannels, this.filteredChannelsCount].forEach(el => {
            el.classList.add('pulse');
            setTimeout(() => el.classList.remove('pulse'), 1000);
        });
    }

    showControls(show) {
        this.controlsSection.style.display = show ? 'block' : 'none';
        this.channelsSection.style.display = show ? 'block' : 'none';
        
        if (show) {
            this.controlsSection.classList.add('fade-in');
            this.channelsSection.classList.add('fade-in');
        }
    }

    showLoadingOverlay(show) {
        this.loadingOverlay.style.display = show ? 'flex' : 'none';
    }

    showUploadProgress(show) {
        this.uploadProgress.style.display = show ? 'block' : 'none';
        if (!show) {
            this.updateProgress(0);
        }
    }

    showToast(message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `
            <div style="display: flex; align-items: center; gap: 10px;">
                <i class="fas ${
                    type === 'success' ? 'fa-check-circle' :
                    type === 'error' ? 'fa-exclamation-circle' :
                    type === 'warning' ? 'fa-exclamation-triangle' :
                    'fa-info-circle'
                }"></i>
                <span>${message}</span>
            </div>
        `;
        
        this.toastContainer.appendChild(toast);
        
        // Auto remove after 4 seconds
        setTimeout(() => {
            toast.classList.add('removing');
            setTimeout(() => {
                if (toast.parentNode) {
                    toast.parentNode.removeChild(toast);
                }
            }, 300);
        }, 4000);
    }
}

// Initialize the application
let iptvManager;

document.addEventListener('DOMContentLoaded', () => {
    iptvManager = new IPTVManager();
    
    // Add some sample data for demonstration (remove in production)
    if (window.location.search.includes('demo=true')) {
        setTimeout(() => {
            iptvManager.channels = [
                {
                    id: 'demo1',
                    name: 'Demo Channel 1',
                    category: 'Entertainment',
                    url: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4',
                    logo: '',
                    isFavorite: false
                },
                {
                    id: 'demo2',
                    name: 'Demo Channel 2',
                    category: 'News',
                    url: 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_2mb.mp4',
                    logo: '',
                    isFavorite: true
                }
            ];
            iptvManager.filteredChannels = [...iptvManager.channels];
            iptvManager.populateCategories();
            iptvManager.displayChannels();
            iptvManager.updateStats();
            iptvManager.showControls(true);
        }, 1000);
    }
});

// Export for global access
window.iptvManager = iptvManager;