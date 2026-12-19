  GameScene.prototype._setRetrieveIdle = function () {
    if (this.phase !== 'retrieve' || !this.retrieveState || this._retrieveReturning) return
    this.retrieveState.slowHeld = false
    this.retrieveState.action = 'idle'
    this.retrieveUI?.setHint('止めて様子を見る。魚によっては止めが効く')
    this._setRetrievePlayerPose(false)
  }
  GameScene.prototype._startSlowRetrieve = function () {
    if (this.phase !== 'retrieve' || !this.retrieveState) return
    this.retrieveState.slowHeld = true
    this.retrieveState.action = 'slowReel'
    this.retrieveUI?.setHint('ゆっくり巻き中。追ってくる魚を見逃さない')
    this._setRetrievePlayerPose(true, true)
  }

  GameScene.prototype._stopSlowRetrieve = function () {
    if (!this.retrieveState) return
    this.retrieveState.slowHeld = false
    if (this.phase === 'retrieve') this.retrieveState.action = 'idle'
    this._setRetrievePlayerPose(false)
  }
