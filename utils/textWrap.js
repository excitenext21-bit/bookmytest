import { errorToast } from "../components/toast/Toast"

const textWrap = (infoRecv) => {

    if (infoRecv && infoRecv.length > 10) {
        return infoRecv.slice(0, 10) + "..."
    }
    else {
        return infoRecv
    }
}

const LandingPagetextWrap = (infoRecv) => {

    if (infoRecv && infoRecv.length > 30) {
        return infoRecv.slice(0, 30) + "..."
    }
    else {
        return infoRecv;
    }
}

const ErrorMessageHandle = (message) =>{
    if (message){
        return errorToast(message)
    } else {
        return errorToast("Something went wrong")
    }

}

export { textWrap }
export { LandingPagetextWrap }
export{ ErrorMessageHandle }