package tn.smartrecruit.ui.screens.recruiter

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.async
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import tn.smartrecruit.data.remote.dto.OfferApplicationStatsDto
import tn.smartrecruit.data.repository.ApplicationRepository
import tn.smartrecruit.data.repository.RecruiterCandidatureItem

data class RecruiterApplicationsUiState(
    val loading: Boolean = true,
    val refreshing: Boolean = false,
    val applications: List<RecruiterCandidatureItem> = emptyList(),
    val offers: List<OfferApplicationStatsDto> = emptyList(),
    val offerFilter: String? = null,
    val statusFilter: String? = null,
    val candidateQuery: String = "",
    val error: String? = null,
    val filtersError: String? = null
)

class RecruiterApplicationsViewModel(private val repository: ApplicationRepository) : ViewModel() {

    private val _state = MutableStateFlow(RecruiterApplicationsUiState())
    val state: StateFlow<RecruiterApplicationsUiState> = _state.asStateFlow()

    fun reload(pull: Boolean = false) {
        val current = _state.value
        viewModelScope.launch {
            _state.update {
                it.copy(
                    loading = !pull,
                    refreshing = pull,
                    error = null,
                    filtersError = null
                )
            }

            val offersRequest = async { repository.recruiterApplicationStats() }
            val applicationsRequest = async {
                repository.recruiterApplications(current.offerFilter, current.statusFilter)
            }
            val offers = offersRequest.await()
            val applications = applicationsRequest.await()

            _state.update { previous ->
                previous.copy(
                    loading = false,
                    refreshing = false,
                    offers = offers.getOrNull()?.offers ?: previous.offers,
                    applications = applications.getOrElse { previous.applications },
                    error = applications.exceptionOrNull()?.message,
                    filtersError = offers.exceptionOrNull()?.message
                )
            }
        }
    }

    fun setOfferFilter(value: String?) {
        if (value == _state.value.offerFilter) return
        _state.update { it.copy(offerFilter = value, applications = emptyList()) }
        reload()
    }

    fun setStatusFilter(value: String?) {
        if (value == _state.value.statusFilter) return
        _state.update { it.copy(statusFilter = value, applications = emptyList()) }
        reload()
    }

    fun setCandidateQuery(value: String) {
        _state.update { it.copy(candidateQuery = value) }
    }
}
