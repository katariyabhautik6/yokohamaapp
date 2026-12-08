import { useCallback, useState } from 'react'
import { readFileAsDataUrl } from '../lib/fileDataUrl'
import {
  readJson,
  writeJson,
  STORAGE_KEYS,
  isCandidatesShape,
  isJobRequirementsShape,
  isReferralsShape,
  isFollowUpsShape,
  isShortlistedShapeArray,
} from '../lib/storage'
import { makeId } from '../lib/utils'
import type {
  Candidate,
  CandidateStatus,
  JobRequirement,
  Referral,
  FollowUp,
  ShortlistedCandidate,
} from '../types'
import type {
  CandidateFormData,
  JobRequirementFormData,
  ReferralFormData,
  FollowUpFormData,
  ShortlistFormData,
  InterviewStatus,
} from '../types'

/* ------------------------------------------------------------------
   Recruitment storage hook — all data persisted in LocalStorage
   Resumes are stored as object URLs (blob: URLs), NOT Base64, to
   avoid bloating LocalStorage. File metadata is stored instead.
------------------------------------------------------------------- */

export function useRecruitmentStorage() {
  const [candidates, setCandidates] = useState<Candidate[]>(() =>
    readJson(STORAGE_KEYS.candidates, [], isCandidatesShape),
  )
  const [jobRequirements, setJobRequirements] = useState<JobRequirement[]>(() =>
    readJson(STORAGE_KEYS.jobRequirements, [], isJobRequirementsShape),
  )
  const [referrals, setReferrals] = useState<Referral[]>(() =>
    readJson(STORAGE_KEYS.referrals, [], isReferralsShape),
  )
  const [followUps, setFollowUps] = useState<FollowUp[]>(() =>
    readJson(STORAGE_KEYS.followUps, [], isFollowUpsShape),
  )
  const [shortlisted, setShortlisted] = useState<ShortlistedCandidate[]>(() =>
    readJson(STORAGE_KEYS.shortlisted, [], isShortlistedShapeArray),
  )

  /* ---------- Candidates ---------- */

  const saveCandidates = useCallback((next: Candidate[]) => {
    setCandidates(next)
    writeJson(STORAGE_KEYS.candidates, next)
  }, [])

  const addCandidate = useCallback(
    (form: CandidateFormData) => {
      const candidateId = `CAND-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`
      const now = new Date().toISOString()
      const resumeUrl = form.resume ? URL.createObjectURL(form.resume) : undefined
      const candidate: Candidate = {
        id: makeId('cand'),
        candidateId,
        fullName: form.fullName,
        mobile: form.mobile,
        email: form.email || undefined,
        qualification: form.qualification || undefined,
        itiTrade: form.itiTrade || undefined,
        skills: form.skills || undefined,
        experience: form.experience || undefined,
        gender: form.gender || undefined,
        state: form.state || undefined,
        city: form.city || undefined,
        address: form.address || undefined,
        referralCode: form.referralCode || undefined,
        registrationDate: now,
        source: form.referralCode ? 'referral' : 'direct',
        status: 'applied',
        resumeFileName: form.resume?.name,
        resumeUrl,
        updatedAt: now,
      }
      const next = [candidate, ...candidates]
      saveCandidates(next)
      if (form.resume) {
        void readFileAsDataUrl(form.resume).then((dataUrl) => {
          setCandidates((prev) => {
            const updated = prev.map((c) => (c.id === candidate.id ? { ...c, resumeUrl: dataUrl } : c))
            writeJson(STORAGE_KEYS.candidates, updated)
            return updated
          })
        })
      }
      return candidate
    },
    [candidates, saveCandidates],
  )

  const updateCandidate = useCallback(
    (id: string, updates: Partial<Candidate>) => {
      const next = candidates.map((c) =>
        c.id === id ? { ...c, ...updates, updatedAt: new Date().toISOString() } : c,
      )
      saveCandidates(next)
    },
    [candidates, saveCandidates],
  )

  const deleteCandidate = useCallback((id: string) => {
    const candidate = candidates.find((c) => c.id === id)
    if (candidate?.resumeUrl) {
      URL.revokeObjectURL(candidate.resumeUrl)
    }
    const next = candidates.filter((c) => c.id !== id)
    saveCandidates(next)
    // Also remove from shortlisted for all jobs
    const nextShortlisted = shortlisted.filter((s) => s.candidateId !== id)
    setShortlisted(nextShortlisted)
    writeJson(STORAGE_KEYS.shortlisted, nextShortlisted)
  }, [candidates, saveCandidates])

  const changeCandidateStatus = useCallback((id: string, status: CandidateStatus) => {
    updateCandidate(id, { status })
  }, [updateCandidate])

  /* ---------- Job Requirements ---------- */

  const saveJobRequirements = useCallback((next: JobRequirement[]) => {
    setJobRequirements(next)
    writeJson(STORAGE_KEYS.jobRequirements, next)
  }, [])

  const addJobRequirement = useCallback(
    (form: JobRequirementFormData) => {
      const now = new Date().toISOString()
      const job: JobRequirement = {
        id: makeId('job'),
        jobTitle: form.jobTitle,
        company: form.company,
        workSite: form.workSite,
        requiredQualification: form.requiredQualification,
        itiTrade: form.itiTrade,
        requiredSkills: form.requiredSkills,
        experienceRequired: form.experienceRequired,
        gender: form.gender,
        salaryStructure: form.salaryStructure,
        vacancies: parseInt(form.vacancies, 10) || 0,
        jobDescription: form.jobDescription,
        assignedStaff: form.assignedStaff,
        status: form.status,
        createdAt: now,
        updatedAt: now,
        applicationCount: 0,
        rejectedCandidateIds: [],
      }
      const next = [job, ...jobRequirements]
      saveJobRequirements(next)
      return job
    },
    [jobRequirements, saveJobRequirements],
  )

  const updateJobRequirement = useCallback(
    (id: string, updates: Partial<JobRequirement>) => {
      const next = jobRequirements.map((j) =>
        j.id === id ? { ...j, ...updates, updatedAt: new Date().toISOString() } : j,
      )
      saveJobRequirements(next)
    },
    [jobRequirements, saveJobRequirements],
  )

  const deleteJobRequirement = useCallback((id: string) => {
    const next = jobRequirements.filter((j) => j.id !== id)
    saveJobRequirements(next)
    // Remove shortlisted entries for this job
    const nextShortlisted = shortlisted.filter((s) => s.jobRequirementId !== id)
    setShortlisted(nextShortlisted)
    writeJson(STORAGE_KEYS.shortlisted, nextShortlisted)
  }, [jobRequirements, shortlisted, saveJobRequirements])

  const hideCandidateForJob = useCallback((jobId: string, candidateId: string) => {
    const job = jobRequirements.find((j) => j.id === jobId)
    if (!job || job.rejectedCandidateIds.includes(candidateId)) return
    updateJobRequirement(jobId, {
      rejectedCandidateIds: [...job.rejectedCandidateIds, candidateId],
    })
  }, [jobRequirements, updateJobRequirement])

  const unhideCandidateForJob = useCallback((jobId: string, candidateId: string) => {
    const job = jobRequirements.find((j) => j.id === jobId)
    if (!job) return
    updateJobRequirement(jobId, {
      rejectedCandidateIds: job.rejectedCandidateIds.filter((id) => id !== candidateId),
    })
  }, [jobRequirements, updateJobRequirement])

  const incrementApplicationCount = useCallback((jobId: string) => {
    const job = jobRequirements.find((j) => j.id === jobId)
    if (!job) return
    updateJobRequirement(jobId, { applicationCount: job.applicationCount + 1 })
  }, [jobRequirements, updateJobRequirement])

  /* ---------- Referrals ---------- */

  const saveReferrals = useCallback((next: Referral[]) => {
    setReferrals(next)
    writeJson(STORAGE_KEYS.referrals, next)
  }, [])

  const generateReferralCode = useCallback(
    (employeeCode: string) => {
      const base = `REF-${employeeCode.toUpperCase()}`
      const exists = referrals.some((r) => r.referralCode === base)
      if (!exists) return base
      return `${base}-${Date.now().toString(36).slice(-4)}`
    },
    [referrals],
  )

  const addReferral = useCallback(
    (form: ReferralFormData) => {
      const referralCode = generateReferralCode(form.employeeCode)
      const now = new Date().toISOString()
      const referral: Referral = {
        id: makeId('ref'),
        referralCode,
        referrerName: form.referrerName,
        employeeCode: form.employeeCode,
        referredCandidateName: form.referredCandidateName,
        status: form.status,
        createdAt: now,
        updatedAt: now,
      }
      const next = [referral, ...referrals]
      saveReferrals(next)
      return referral
    },
    [referrals, generateReferralCode, saveReferrals],
  )

  const updateReferral = useCallback(
    (id: string, updates: Partial<Referral>) => {
      const next = referrals.map((r) =>
        r.id === id ? { ...r, ...updates, updatedAt: new Date().toISOString() } : r,
      )
      saveReferrals(next)
    },
    [referrals, saveReferrals],
  )

  const deleteReferral = useCallback((id: string) => {
    const next = referrals.filter((r) => r.id !== id)
    saveReferrals(next)
  }, [referrals, saveReferrals])

  /* ---------- Follow-ups ---------- */

  const saveFollowUps = useCallback((next: FollowUp[]) => {
    setFollowUps(next)
    writeJson(STORAGE_KEYS.followUps, next)
  }, [])

  const addFollowUp = useCallback(
    (form: FollowUpFormData) => {
      const candidate = candidates.find((c) => c.id === form.candidateId)
      const job = jobRequirements.find((j) => j.id === form.jobRequirementId)
      const now = new Date().toISOString()
      const followUp: FollowUp = {
        id: makeId('fu'),
        candidateId: form.candidateId,
        candidateName: candidate?.fullName || 'Unknown',
        jobRequirementId: form.jobRequirementId,
        jobRequirementTitle: job?.jobTitle,
        callDate: form.callDate,
        followUpDate: form.followUpDate,
        callStatus: form.callStatus,
        remarks: form.remarks,
        assignedStaff: form.assignedStaff,
        nextFollowUpDate: form.nextFollowUpDate,
        createdAt: now,
        updatedAt: now,
      }
      const next = [followUp, ...followUps]
      saveFollowUps(next)
      return followUp
    },
    [candidates, jobRequirements, followUps, saveFollowUps],
  )

  const updateFollowUp = useCallback(
    (id: string, updates: Partial<FollowUp>) => {
      const next = followUps.map((f) =>
        f.id === id ? { ...f, ...updates, updatedAt: new Date().toISOString() } : f,
      )
      saveFollowUps(next)
    },
    [followUps, saveFollowUps],
  )

  const deleteFollowUp = useCallback((id: string) => {
    const next = followUps.filter((f) => f.id !== id)
    saveFollowUps(next)
  }, [followUps, saveFollowUps])

  /* ---------- Shortlisted ---------- */

  const saveShortlisted = useCallback((next: ShortlistedCandidate[]) => {
    setShortlisted(next)
    writeJson(STORAGE_KEYS.shortlisted, next)
  }, [])

  const addToShortlist = useCallback(
    (form: ShortlistFormData) => {
      const candidate = candidates.find((c) => c.id === form.candidateId)
      const job = jobRequirements.find((j) => j.id === form.jobRequirementId)
      const now = new Date().toISOString()
      const entry: ShortlistedCandidate = {
        id: makeId('short'),
        candidateId: form.candidateId,
        candidateName: candidate?.fullName || 'Unknown',
        jobRequirementId: form.jobRequirementId,
        jobTitle: job?.jobTitle || 'Unknown',
        qualification: candidate?.qualification || '',
        skills: candidate?.skills || '',
        experience: candidate?.experience || '',
        assignedStaff: job?.assignedStaff || '',
        shortlistDate: now,
        interviewStatus: form.interviewStatus,
        interviewDate: form.interviewDate,
        interviewer: form.interviewer,
        interviewVenue: form.interviewVenue,
        updatedAt: now,
      }
      // Update candidate status (selected/rejected/shortlisted)
      if (candidate) {
        const nextCandStatus =
          form.interviewStatus === 'passed'
            ? 'selected'
            : form.interviewStatus === 'failed'
              ? 'rejected'
              : 'shortlisted'
        updateCandidate(candidate.id, { status: nextCandStatus })
      }
      const next = [entry, ...shortlisted]
      saveShortlisted(next)
      return entry
    },
    [candidates, jobRequirements, shortlisted, updateCandidate, saveShortlisted],
  )

  const updateShortlistInterviewStatus = useCallback(
    (
      id: string,
      interviewStatus: InterviewStatus,
      details?: { interviewDate?: string; interviewer?: string; interviewVenue?: string },
    ) => {
      const existing = shortlisted.find((s) => s.id === id)
      const next = shortlisted.map((s) =>
        s.id === id
          ? {
              ...s,
              interviewStatus,
              ...(details?.interviewDate !== undefined ? { interviewDate: details.interviewDate } : {}),
              ...(details?.interviewer !== undefined ? { interviewer: details.interviewer } : {}),
              ...(details?.interviewVenue !== undefined ? { interviewVenue: details.interviewVenue } : {}),
              updatedAt: new Date().toISOString(),
            }
          : s,
      )
      if (existing) {
        const cand = candidates.find((c) => c.id === existing.candidateId)
        if (cand) {
          if (interviewStatus === 'passed') updateCandidate(cand.id, { status: 'selected' })
          else if (interviewStatus === 'failed') updateCandidate(cand.id, { status: 'rejected' })
        }
      }
      saveShortlisted(next)
    },
    [shortlisted, candidates, updateCandidate, saveShortlisted],
  )

  const removeFromShortlist = useCallback((id: string) => {
    const next = shortlisted.filter((s) => s.id !== id)
    saveShortlisted(next)
  }, [shortlisted, saveShortlisted])

  /* ---------- Resume cleanup ---------- */

  const revokeResumeUrl = useCallback((url: string | undefined) => {
    if (url) {
      URL.revokeObjectURL(url)
    }
  }, [])

  return {
    // State
    candidates,
    jobRequirements,
    referrals,
    followUps,
    shortlisted,

    // Candidate actions
    addCandidate,
    updateCandidate,
    deleteCandidate,
    changeCandidateStatus,

    // Job requirement actions
    addJobRequirement,
    updateJobRequirement,
    deleteJobRequirement,
    hideCandidateForJob,
    unhideCandidateForJob,
    incrementApplicationCount,

    // Referral actions
    generateReferralCode,
    addReferral,
    updateReferral,
    deleteReferral,

    // Follow-up actions
    addFollowUp,
    updateFollowUp,
    deleteFollowUp,

    // Shortlist actions
    addToShortlist,
    updateShortlistInterviewStatus,
    removeFromShortlist,

    // Utils
    revokeResumeUrl,
  }
}
