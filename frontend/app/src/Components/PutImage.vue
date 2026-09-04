<script setup>
import { ref } from 'vue'
import AppButton from './AppButton.vue'
import { userAvatar } from '../Stores/avatar.js'
import { useI18n } from 'vue-i18n'

const { t, locale } = useI18n({useScope: 'global'})

const emit = defineEmits(['close'])
const avatarStore = userAvatar()

const errorMsg = ref('')
const selectedFile = ref(null)
const previewUrl = ref(null)
const isDragging = ref(false)
const fileInputRef = ref(null)

const triggerFileInput = () => {
	fileInputRef.value.click()
}

const validateAndSetFile = (file) => {
	errorMsg.value = ''

	if (!file) return

	if (file.type !== 'image/png') {
		errorMsg.value = 'Please put a PNG file.'
		return
	}

	if (file.size > 2 * 1024 * 1024) {
		errorMsg.value = 'Invalid file size (max 2 MB).'
		return
	}

	selectedFile.value = file
	previewUrl.value = URL.createObjectURL(file)
}

const onDragOver = (e) => {
	e.preventDefault()
	isDragging.value = true
}

const onDragLeave = () => {
	isDragging.value = false
}

const onDrop = (e) => {
	e.preventDefault()
	isDragging.value = false
	const files = e.dataTransfer.files
	if (files.length > 0) {
		validateAndSetFile(files[0])
	}
}

const onFileChange = (e) => {
	const files = e.target.files
	if (files.length > 0) {
		validateAndSetFile(files[0])
	}
}

const handleSubmit = async () => {
	if (!selectedFile.value) {
		errorMsg.value = 'Select a file.'
		return
	}

	try {
		await avatarStore.fetchAvatarImage(selectedFile.value)
		emit('close')
		window.location.reload()
	} catch (err) {
		errorMsg.value = err.message
	}
}
</script>

<template>
	<Teleport to="body">
		<div class="modal-overlay" @click.self="emit('close')">
			<div class="modal-content">
				<div class="modal-body">
					<form @submit.prevent="handleSubmit">
						<div class="field">
							<div
								class="drop-zone"
								:class="{ 'drag-over': isDragging }"
								@click="triggerFileInput"
								@dragover="onDragOver"
								@dragleave="onDragLeave"
								@drop="onDrop">
								<template v-if="previewUrl">
									<img :src="previewUrl" alt="Avatar" class="preview-img">
								</template>
								<template v-else>
									{{t('putimage.put_a_file')}} <strong>.png</strong> {{t('putimage.here')}} <br>
									{{t('putimage.or_click')}}
								</template>

								<input
									ref="fileInputRef"
									type="file"
									accept="image/png"
									style="display: none;"
									@change="onFileChange"
								>
							</div>
						</div>

						<div class="submit">
							<AppButton type="submit" variant="secondary">{{t('putimage.submit')}}</AppButton>
						</div>
					</form>

					<p v-if="errorMsg" class="error-msg">{{ errorMsg }}</p>
				</div>
			</div>
		</div>
	</Teleport>
</template>

<style scoped>
.modal-overlay {
	position: fixed;
	inset: 0;
	background-color: rgba(0, 0, 0, 0.6);
	display: flex;
	justify-content: center;
	align-items: center;
	z-index: 1000;
}

.modal-content {
	background-color: #e7e7e7;
	width: 320px;
	max-width: 90vw;
	text-align: center;
	padding: 20px;
	border-radius: 7px;
}

.drop-zone {
	border: 2px dashed #a0a0a0;
	border-radius: 8px;
	padding: 25px 15px;
	cursor: pointer;
	background-color: #f9f9f9;
	transition: background-color 0.2s, border-color 0.2s;
	user-select: none;
}

.drop-zone.drag-over {
	border-color: #4CAF50;
	background-color: #e8f5e9;
}

.preview-img {
	width: 80px;
	height: 80px;
	border-radius: 50%;
	object-fit: cover;
}

.submit {
	margin-top: 20px;
}

.error-msg {
	color: #d9534f;
	margin-top: 10px;
	font-size: 14px;
}
</style>
