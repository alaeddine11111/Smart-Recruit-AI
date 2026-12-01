package tn.smartrecruit.ui.screens.recruiter

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.async
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import tn.smartrecruit.data.remote.dto.CandidateProfileDto
import tn.smartrecruit.data.remote.dto.CvInfoDto
import tn.smartrecruit.data.remote.dto.RecruiterCandidateDto
import tn.smartrecruit.data.remote.dto.RecruiterCandidatureDto
import tn.smartrecruit.data.repository.ApplicationRepository
import tn.smartrecruit.data.repository.CvRepository

data class RecruiterApplicationDetailUiState(
    val loading: Boolean = true,
    val application: RecruiterCandidatureDto? = null,
    val candidate: RecruiterCandidateDto? = null,
    val profile: CandidateProfileDto? = null,
    val cv: CvInfoDto? = null,
    val candidateError: String? = null,
    val profileError: String? = null,
    val cvError: String? = null,
    val error: String? = null,
    val saving: Boolean = false,
    val message: String? = null,
    val actionError: Boolean = false
)

class RecruiterApplicationDetailViewModel(
    private val applications: ApplicationRepository,
    private val cvRepository: CvRepository
) : ViewModel() {

    private val _state = MutableStateFlow(RecruiterApplicationDetailUiState())
    val state: StateFlow<RecruiterApplicationDetailUiState> = _state.asStateFlow()

    fun load(applicationId: String) {
        if (_state.value.application?.id == applicationId) return
        viewModelScope.launch {
            _state.value = RecruiterApplicationDetailUiState(loading = true)

            val applicationResult = applications.recruiterApplication(applicationId)
            val application = applicationResult.getOrElse { error ->
                _state.update { it.copy(loading = false, error = error.message ?: "Candidature introuvable.") }
                return@launch
            }
            _state.update { it.copy(application = application) }

            val candidateRequest = async { applications.recruiterCandidate(applicationId) }
            val profileRequest = async { cvRepository.candidateProfileForApplication(applicationId) }
            val cvRequest = async { cvRepository.candidateCvForApplication(applicationId) }
            val candidate = candidateRequest.await()
            val profile = profileRequest.await()
            val cv = cvRequest.await()

            _state.update {
                it.copy(
                    loading = false,
                    candidate = candidate.getOrNull(),
                    profile = profile.getOrNull(),
                    cv = cv.getOrNull(),
                    candidateError = candidate.exceptionOrNull()?.message,
                    profileError = profile.exceptionOrNull()?.message,
                    cvError = cv.exceptionOrNull()?.message
                )
            }
        }
    }

    fun updateStatus(status: String) {
        val application = _state.value.application ?: return
        if (_state.value.saving || application.statut == status) return

        viewModelScope.launch {
            _state.update { it.copy(saving = true, message = null) }
            applications.updateRecruiterApplicationStatus(application.id, status)
                .onSuccess { updated ->
                    _state.update {
                        it.copy(
                            application = updated,
                            saving = false,
                            message = "Candidature mise à jour : ${applicationStatusLabel(status).lowercase()}.",
                            actionError = false
                        )
                    }
                }
                .onFailure { error ->
                    _state.update {
                        it.copy(
                            saving = false,
                            message = error.message ?: "Impossible de mettre à jour cette candidature.",
                            actionError = true
                        )
                    }
                }
        }
    }
}
