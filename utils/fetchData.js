const baseUrl =
  typeof window !== 'undefined'
    ? ''
    : (process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000')

const apiUrl = (url) => `${baseUrl}/api/${String(url).replace(/^\/+/, '')}`

export const getData = async (url, token) => {
    const res = await fetch(apiUrl(url), {
        method: 'GET',
        headers: {
            'Authorization': token
        }
    })
    const data = await res.json()
    return data
}

export const postData = async (url, post, token) => {
    const res = await fetch(apiUrl(url), {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': token
        },
        body: JSON.stringify(post)
    })
    const data = await res.json()
    return data
}

export const putData = async (url, post, token) => {
    const res = await fetch(apiUrl(url), {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': token
        },
        body: JSON.stringify(post)
    })
    const data = await res.json()
    return data
}

export const patchData = async (url, post, token) => {
    const res = await fetch(apiUrl(url), {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': token
        },
        body: JSON.stringify(post)
    })
    const data = await res.json()
    return data
}
export const deleteData = async (url, token) => {
    const res = await fetch(apiUrl(url), {
        method: 'DELETE',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': token
        },
    })
    const data = await res.json()
    return data
}