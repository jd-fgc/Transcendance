<!-- JS -->

<script setup>
	import { ref } from 'vue'
	const message = ref('LOGO')
  const showModalIn = ref(false)
  const showModalUp = ref(false)
  const showChat = ref(false)
</script>

<!-- HTML -->

<template>

  <!-- Sign in and sign up buttons -->

  <div class="sign">
	  <button @click="showModalUp = true">Login</button>
  </div>

  <div id="modal_in" v-if="showModalIn" style="display: flex;">
    <div class="modal_in-content">
      <h1>SIGN IN</h1>
      <button @click="showModalIn = false">Close</button>
    </div>
  </div>

  <div id="modal_up" v-if="showModalUp" style="display: flex;">
    <div class="modal_up-content">
      <h1>SIGN UP</h1>
      <button @click="showModalUp = false">Close</button>
    </div>
  </div>

<!-- LOGO -->

  <h1>{{ message }}</h1>

<!-- Menu buttons -->

  <div class="buttons">
  <button>Arcade mode</button>
  <button>Multiplayer</button>
  <button>Training</button>
  <button>Options</button>
  <button>Logout</button>
  </div>

<!-- Chat -->

  <div class="chat">
    <button @click="showChat = true">Chat</button>
  </div>

  <div id="modal_chat" v-if="showChat" style="display: flex;">
    <div class="modal_chat-content">
      <div class="header">
        <h3>Chat</h3>
      </div>
      <div class="body">
      </div>
      <div class="footer">
        <input id="message" type="text" name="message" placeholder="Send message">
         <div class="close_chat">
          <button @click="showChat = false">Close Chat</button>
        </div>
      </div>
    </div>
  </div>
</template>

<!-- CSS -->

<style scoped>

/* <!-- Sign in and sign up buttons --> */

.sign {
  position: absolute;
  top: 15px;
  right: 15px;
}

#modal_up {
  position: fixed;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.6);

  display: none;
  justify-content: center;
  align-items: center;
}

.modal_up-content {
  background-color: white;
  min-width: 35vw;
  width: calc(100vw - 750px);
  text-align: center;
  min-height: 35vh;
  padding: calc(100vh - 750px);
  border-radius: 7px;
}

/* <!-- Menu buttons --> */

.buttons {
  display: grid;
  grid-template-columns: repeat(1, 115px);
  grid-gap: 20px;
  grid-auto-rows: minmax(75px, auto);
  place-content: center;
  min-height: 83vh;
}

.buttons button {
	background-color: #f1f0f7;
	font-size: 1.0rem;
	font-weight: bold;
	border-radius: 8px;
}

.buttons button {
	background-color: #cecefc; /* Indigo plus foncé */
  	transform: translateY(-2px);
}

.buttons button {
  transform: translateY(0);
}

/* LOGO */

h1 {
color: #000000;
text-align: center;
}

/* CHAT */

.chat {
  position: absolute;
  bottom: 15px;
  right: 15px;
}

#modal_chat {
  position: absolute;
  inset: 0;

  display: none;
  pointer-events: none;
  justify-content: right;
}

.modal_chat-content {
  pointer-events: auto;
  position: absolute;
  bottom: 0px;
  max-width: 40vw;
  width: calc(100vw - 600px);
  min-width: 40vw;
  height: calc(100vh - 520px);
  min-height: 50vh;
  background-color: #e7e7e7;
  border-radius: 8px 8px 0 0;
  box-shadow: 0px 0px 50px rgba(0, 0, 0, 0.15);
}

.header {
    background-color: rgb(185, 185, 197);
    border-radius: 15px 15px 15px 15px;
    text-align: center;
}

.footer {
  position: absolute;
  bottom: 15px;
}

.close_chat {
  position: fixed;
  bottom: 15px;
  right: 15px;
}

</style>
