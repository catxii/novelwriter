(function () {
  const api = window.novelDesktopApi
  if (!api || typeof api.getActivationStatus !== 'function') return

  const state = {
    status: null,
    modalOpen: false,
    appVersion: 'v 1.1 bate',
  }

  const style = document.createElement('style')
  style.textContent = `
    .nw-activation-pill {
      position: fixed;
      right: 16px;
      bottom: 16px;
      z-index: 2147483000;
      border: 0;
      border-radius: 999px;
      padding: 8px 12px;
      font-size: 12px;
      cursor: pointer;
      color: #f7fbff;
      background: #1f5fff;
      box-shadow: 0 8px 26px rgba(8, 18, 40, 0.35);
    }
    .nw-activation-pill.is-active {
      background: #1f2938;
    }
    .nw-activation-mask {
      position: fixed;
      inset: 0;
      z-index: 2147483001;
      background: rgba(7, 10, 16, 0.55);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
    }
    .nw-activation-card {
      width: min(420px, 100%);
      background: #10141d;
      color: #e7eef8;
      border-radius: 12px;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.48);
      padding: 16px;
      border: 1px solid #2a3344;
    }
    .nw-activation-card h3 {
      margin: 0 0 8px;
      font-size: 17px;
    }
    .nw-activation-note {
      margin: 0 0 14px;
      color: #9eb0c8;
      font-size: 12px;
      line-height: 1.5;
    }
    .nw-activation-card label {
      display: block;
      margin: 8px 0 6px;
      font-size: 12px;
      color: #9eb0c8;
    }
    .nw-activation-card input {
      width: 100%;
      border: 1px solid #31415c;
      background: #0c1017;
      color: #f2f7ff;
      border-radius: 8px;
      padding: 10px 11px;
      outline: none;
    }
    .nw-activation-actions {
      margin-top: 14px;
      display: flex;
      justify-content: flex-end;
      gap: 10px;
    }
    .nw-activation-actions button {
      border: 0;
      border-radius: 8px;
      padding: 8px 12px;
      cursor: pointer;
    }
    .nw-btn-cancel {
      background: #2a3344;
      color: #f1f5fc;
    }
    .nw-btn-submit {
      background: #1f5fff;
      color: #fff;
    }
    .nw-activation-msg {
      margin-top: 10px;
      min-height: 16px;
      color: #ffc977;
      font-size: 12px;
    }
    .nw-inline-license {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 2px 9px;
      border-radius: 999px;
      font-size: 12px;
      line-height: 1.4;
      border: 1px solid #d64d3f;
      background: #fff1ef;
      color: #b63327;
      white-space: nowrap;
    }
    .nw-inline-license.is-active {
      border-color: #2f8b5f;
      background: #ecfff4;
      color: #23744e;
    }
    .nw-home-license {
      margin-left: 2px;
    }
    .nw-settings-license {
      margin-left: 8px;
      vertical-align: middle;
    }
    .nw-brand-meta {
      margin-top: 2px;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 12px;
      color: #7f8881;
      line-height: 1;
    }
    .nw-brand-meta .nw-inline-license {
      padding: 2px 8px;
      font-size: 11px;
    }
    .nw-editor-license-tip {
      margin-left: 0;
      font-size: 12px;
      color: #f0c29f;
      line-height: 1.35;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      white-space: nowrap;
    }
    .nw-editor-license-tip .nw-inline-license {
      padding: 1px 8px;
      font-size: 11px;
      border-color: #e8715d;
      background: #4d2722;
      color: #ffd6cc;
    }
    .nw-editor-license-tip .nw-inline-license.is-active {
      border-color: #3ea57b;
      background: #1b3b31;
      color: #cbffe7;
    }
  `
  document.head.appendChild(style)

  const badge = document.createElement('button')
  badge.className = 'nw-activation-pill'
  badge.type = 'button'
  badge.textContent = 'Activation: checking...'
  badge.addEventListener('click', () => {
    openModal()
  })
  document.body.appendChild(badge)

  function setBadge(status) {
    const activated = Boolean(status && status.activated)
    badge.classList.toggle('is-active', activated)
    badge.textContent = activated ? 'Activation: active' : 'Activation: required'
  }

  function getLicenseText() {
    return state.status && state.status.activated ? '已激活' : '未激活'
  }

  function applyLicenseClass(el) {
    if (!el) return
    el.classList.toggle('is-active', Boolean(state.status && state.status.activated))
  }

  function decorateHomeVersion() {
    const host = document.querySelector('.project-home-version')
    if (!host) return
    let node = host.querySelector('.nw-home-license')
    if (!node) {
      node = document.createElement('span')
      node.className = 'nw-inline-license nw-home-license'
      host.appendChild(node)
    }
    node.textContent = getLicenseText()
    applyLicenseClass(node)
  }

  function decorateSettingsVersion() {
    const host = document.querySelector('.project-settings-version')
    if (!host) return
    let node = host.querySelector('.nw-settings-license')
    if (!node) {
      node = document.createElement('span')
      node.className = 'nw-inline-license nw-settings-license'
      host.appendChild(node)
    }
    node.textContent = '授权状态：' + getLicenseText()
    applyLicenseClass(node)
  }

  function decorateWriterBrand() {
    const host = document.querySelector('.menu-bar .brand .brand-copy, .menu-bar .brand')
    if (!host) return
    let row = host.querySelector('.nw-brand-meta')
    if (!row) {
      row = document.createElement('div')
      row.className = 'nw-brand-meta'
      host.appendChild(row)
    }
    let versionNode = row.querySelector('.nw-brand-version')
    if (!versionNode) {
      versionNode = document.createElement('span')
      versionNode.className = 'nw-brand-version'
      row.appendChild(versionNode)
    }
    versionNode.textContent = state.appVersion || 'v 1.1 bate'

    let licenseNode = row.querySelector('.nw-inline-license')
    if (!licenseNode) {
      licenseNode = document.createElement('span')
      licenseNode.className = 'nw-inline-license'
      row.appendChild(licenseNode)
    }
    licenseNode.textContent = getLicenseText()
    applyLicenseClass(licenseNode)
  }

  function decorateEditorToolbar() {
    const host = document.querySelector('.editor-version-row')
    if (!host) return
    let tip = host.querySelector('.nw-editor-license-tip')
    if (!tip) {
      tip = document.createElement('span')
      tip.className = 'nw-editor-license-tip'
      tip.innerHTML =
        '<span class=\"nw-editor-version-text\"></span><span class=\"nw-inline-license\"></span>'
      host.appendChild(tip)
    }
    const versionText = tip.querySelector('.nw-editor-version-text')
    const licenseNode = tip.querySelector('.nw-inline-license')
    if (versionText) {
      versionText.textContent = '软件版本：' + (state.appVersion || 'v 1.1 bate')
    }
    if (licenseNode) {
      licenseNode.textContent = getLicenseText()
      applyLicenseClass(licenseNode)
    }
  }

  function applyDecorations() {
    decorateHomeVersion()
    decorateSettingsVersion()
    decorateWriterBrand()
    decorateEditorToolbar()
  }

  async function loadAppVersion() {
    if (!api || typeof api.getProjectSettings !== 'function') return
    try {
      const settings = await api.getProjectSettings()
      if (settings && settings.appVersion) {
        state.appVersion = String(settings.appVersion)
      }
    } catch (error) {
      console.error('load app version failed', error)
    }
  }

  async function refreshStatus() {
    try {
      const result = await api.getActivationStatus()
      const nextStatus = result && result.status ? result.status : result
      state.status = nextStatus || null
      setBadge(state.status)
      applyDecorations()
    } catch (error) {
      badge.textContent = 'Activation: unavailable'
      console.error('activation status failed', error)
    }
  }

  async function openModal() {
    if (state.modalOpen) return
    state.modalOpen = true

    const status = state.status || {}
    const mask = document.createElement('div')
    mask.className = 'nw-activation-mask'
    mask.innerHTML = `
      <div class="nw-activation-card">
        <h3>Activate software</h3>
        <p class="nw-activation-note">
          Free mode supports only one project and disables local models.
          Enter your email and activation code to unlock all features.
        </p>
        <label>Email</label>
        <input id="nw-act-email" type="email" placeholder="name@example.com" />
        <label>Activation code</label>
        <input id="nw-act-code" type="text" placeholder="NW-XXXX-XXXX-XXXX-XXXX-XXXX" />
        <div class="nw-activation-msg" id="nw-act-msg"></div>
        <div class="nw-activation-actions">
          <button class="nw-btn-cancel" type="button" id="nw-act-cancel">Cancel</button>
          <button class="nw-btn-submit" type="button" id="nw-act-submit">Activate</button>
        </div>
      </div>
    `

    const emailInput = mask.querySelector('#nw-act-email')
    const codeInput = mask.querySelector('#nw-act-code')
    const submitButton = mask.querySelector('#nw-act-submit')
    const cancelButton = mask.querySelector('#nw-act-cancel')
    const msg = mask.querySelector('#nw-act-msg')

    emailInput.value = (status && status.email) || ''
    emailInput.focus()

    function closeModal() {
      if (mask.parentNode) {
        mask.parentNode.removeChild(mask)
      }
      state.modalOpen = false
    }

    function setMessage(text) {
      msg.textContent = text || ''
    }

    mask.addEventListener('mousedown', function (event) {
      if (event.target === mask) closeModal()
    })
    cancelButton.addEventListener('click', closeModal)
    codeInput.addEventListener('keydown', function (event) {
      if (event.key === 'Enter') {
        event.preventDefault()
        submitButton.click()
      }
    })

    submitButton.addEventListener('click', async function () {
      const email = emailInput.value.trim()
      const activationCode = codeInput.value.trim()
      if (!email || !activationCode) {
        setMessage('Email and activation code are required.')
        return
      }
      submitButton.disabled = true
      setMessage('Activating...')
      try {
        const result = await api.activateWithLicense({ email, activationCode })
        if (result && result.ok) {
          setMessage('Activated successfully.')
          await refreshStatus()
          setTimeout(closeModal, 120)
          return
        }
        setMessage((result && result.error) || 'Activation failed.')
      } catch (error) {
        setMessage((error && error.message) || 'Activation failed.')
      } finally {
        submitButton.disabled = false
      }
    })

    document.body.appendChild(mask)
  }

  let scheduled = false
  const scheduleDecorate = function () {
    if (scheduled) return
    scheduled = true
    requestAnimationFrame(function () {
      scheduled = false
      applyDecorations()
    })
  }

  const observer = new MutationObserver(function () {
    scheduleDecorate()
  })
  observer.observe(document.documentElement, { childList: true, subtree: true })

  loadAppVersion()
    .catch(() => {})
    .finally(() => {
      refreshStatus()
      applyDecorations()
    })
  setInterval(refreshStatus, 60000)
})()
