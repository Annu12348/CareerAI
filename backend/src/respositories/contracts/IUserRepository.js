class IUserRepository {
    async register(data) {
        throw new Error("method not implement")
    }

    async findByEmail(email) {
        throw new Error("method not implement")
    }

    async findById(userId) {
        throw new Error("method not implement")
    }

    async profileUpdate(image, userId) {
        throw new Error("method not implement")
    }

    async resetPasswordByEmail(email, hashedPassword) {
        throw new Error("method not implement")
    }

    async findByGoogleId(googleId) {
        throw new Error("method not implement")
    }

    async linkGoogleAccount(userId, googleId) {
        throw new Error("method not implement")
    }

    async hasGoogleAccount(userId) {
        throw new Error("method not implement")
    }

    async findByGithubId(githubId) {
        throw new Error("method not implement")
    }

    async linkGithubAccount(userId, githubId) {
        throw new Error("method not implement")
    }

    async hasGithubAccount(userId) {
        throw new Error("method not implement")
    }

    async updateLoginStatus(userId) {
        throw new Error("method not implement")
    }

    async markEmailAsVerified(userId) {
        throw new Error("method not implement")
    }

    async updateLogoutStatus(userId) {
        throw new Error("method not implement")
    }
}

export default IUserRepository;